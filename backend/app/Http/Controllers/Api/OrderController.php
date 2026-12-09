<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderTimeline;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use App\Services\PaymobService;
use App\Support\ApiTransformer;
use App\Support\PaymentMethodSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function __construct(
        protected PaymobService $paymobService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $phone = self::cleanPhone($request->string('phone')->toString());

        if ($phone === '') {
            return response()->json(['success' => true, 'count' => 0, 'data' => []]);
        }

        $orders = Order::query()
            ->where('customer_snapshot->phone', $phone)
            ->orWhereHas('customer', fn ($query) => $query->where('phone', $phone))
            ->with(['customer.addresses', 'items', 'timeline'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'count' => $orders->count(),
            'data' => $orders->map(fn (Order $order) => ApiTransformer::order($order))->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer.fullName' => ['required', 'string', 'max:255'],
            'customer.phone' => ['required', 'string', 'min:8', 'max:30'],
            'customer.email' => ['nullable', 'email', 'max:255'],
            'deliveryAddress.id' => ['nullable', 'integer'],
            'deliveryAddress.label' => ['nullable', 'string', 'max:50'],
            'deliveryAddress.fullName' => ['nullable', 'string', 'max:255'],
            'deliveryAddress.phone' => ['nullable', 'string', 'max:30'],
            'deliveryAddress.country' => ['nullable', 'string', 'max:100'],
            'deliveryAddress.city' => ['required', 'string', 'max:100'],
            'deliveryAddress.area' => ['required', 'string', 'max:255'],
            'deliveryAddress.street' => ['required', 'string', 'max:255'],
            'deliveryAddress.building' => ['required', 'string', 'max:100'],
            'deliveryAddress.floorApartment' => ['required', 'string', 'max:100'],
            'deliveryAddress.details' => ['nullable', 'string', 'max:2000'],
            'deliveryAddress.isDefault' => ['nullable', 'boolean'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.productId' => ['required', 'integer', 'min:1'],
            'items.*.variantId' => ['required', 'integer', 'min:1', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
            'paymentMethod' => ['required', 'in:card,cod,wallet'],
            'orderNotes' => ['nullable', 'string', 'max:2000'],
        ]);

        $locale = in_array($request->query('locale'), ['ar', 'en'], true) ? $request->query('locale') : 'ar';
        $isOnlinePayment = in_array($validated['paymentMethod'], ['card', 'wallet'], true);
        $paymobResult = null;

        $order = DB::transaction(function () use ($validated, $isOnlinePayment, $locale, &$paymobResult) {
            $settings = SiteSetting::current();

            if (! PaymentMethodSettings::isAvailableForCheckout($validated['paymentMethod'], $settings->payment_methods)) {
                throw ValidationException::withMessages([
                    'paymentMethod' => 'The selected payment method is not currently available.',
                ]);
            }

            $phone = self::cleanPhone($validated['customer']['phone']);
            if ($phone === '') {
                throw ValidationException::withMessages(['customer.phone' => 'A valid mobile phone number is required.']);
            }

            $customer = Customer::query()->updateOrCreate(
                ['phone' => $phone],
                [
                    'full_name' => trim($validated['customer']['fullName']),
                    'email' => filled($validated['customer']['email'] ?? null) ? trim($validated['customer']['email']) : null,
                ],
            );

            $preparedItems = [];
            $subtotal = 0.0;
            $discountTotal = 0.0;

            foreach ($validated['items'] as $line) {
                $product = Product::query()
                    ->whereKey($line['productId'])
                    ->where('is_active', true)
                    ->with(['images' => fn ($query) => $query->orderByDesc('is_featured')->orderBy('sort_order')])
                    ->first();
                $variant = ProductVariant::query()
                    ->whereKey($line['variantId'])
                    ->where('is_active', true)
                    ->lockForUpdate()
                    ->first();

                if (! $product || ! $variant || $variant->product_id !== $product->id || $variant->id !== $product->variants()->value('id')) {
                    throw ValidationException::withMessages(['items' => 'One or more selected products are unavailable.']);
                }

                $quantity = (int) $line['quantity'];
                if ($variant->stock < $quantity) {
                    throw ValidationException::withMessages(['items' => 'The requested quantity is no longer available.']);
                }

                $unitPrice = (float) $product->price;
                $compareAtPrice = $product->compare_at_price === null ? null : (float) $product->compare_at_price;
                $originalUnitPrice = $compareAtPrice !== null && $compareAtPrice > $unitPrice
                    ? $compareAtPrice
                    : null;
                $discountAmount = $originalUnitPrice === null
                    ? 0.0
                    : ($originalUnitPrice - $unitPrice) * $quantity;
                $lineTotal = $unitPrice * $quantity;
                $subtotal += $lineTotal;
                $discountTotal += $discountAmount;
                $preparedItems[] = compact(
                    'product',
                    'variant',
                    'quantity',
                    'unitPrice',
                    'originalUnitPrice',
                    'discountAmount',
                    'lineTotal',
                );
            }

            $cityFee = \App\Support\DeliveryCities::feeForCity(
                $settings->delivery_cities,
                $validated['deliveryAddress']['city'],
                (float) $settings->delivery_fee,
            );
            if ($cityFee === null) {
                throw ValidationException::withMessages([
                    'deliveryAddress.city' => 'Delivery is not available for the selected city or governorate.',
                ]);
            }

            $deliveryFee = $settings->isFreeShippingEnabled() && $subtotal >= (float) $settings->free_shipping_threshold
                ? 0.0
                : $cityFee;
            $address = self::addressSnapshot($validated['deliveryAddress'], $validated['customer'], $phone);
            $order = Order::query()->create([
                'customer_id' => $customer->id,
                'order_number' => self::orderNumber(),
                'customer_snapshot' => [
                    'fullName' => $customer->full_name,
                    'phone' => $customer->phone,
                    'email' => $customer->email ?? '',
                ],
                'delivery_address_snapshot' => $address,
                'subtotal' => $subtotal,
                'discount_total' => $discountTotal,
                'delivery_fee' => $deliveryFee,
                'total' => $subtotal + $deliveryFee,
                'currency' => $settings->currency,
                'payment_method' => $validated['paymentMethod'],
                'payment_status' => 'Pending',
                'status' => $isOnlinePayment ? 'Pending' : 'Confirmed',
                'order_notes' => $validated['orderNotes'] ?? null,
                'stock_deducted_at' => ! $isOnlinePayment ? now() : null,
            ]);

            foreach ($preparedItems as $prepared) {
                $product = $prepared['product'];
                $variant = $prepared['variant'];
                $image = $product->images->first()?->image_path ?? $variant->imagePaths()[0] ?? null;

                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_variant_id' => $variant->id,
                    'product_title' => $product->title_en ?: $product->title_ar ?: 'Lota Home Product',
                    'product_title_ar' => $product->title_ar ?: $product->title_en,
                    'variant_name' => $variant->color_en ?: $variant->color_ar ?: $variant->name_en ?: $variant->name_ar ?: 'Standard',
                    'variant_name_ar' => $variant->color_ar ?: $variant->color_en ?: $variant->name_ar ?: $variant->name_en,
                    'color_name' => $variant->color_en ?: $variant->color_ar,
                    'color_name_ar' => $variant->color_ar ?: $variant->color_en,
                    'color_hex' => $variant->color_hex,
                    'image_path' => $image,
                    'quantity' => $prepared['quantity'],
                    'unit_price' => $prepared['unitPrice'],
                    'original_unit_price' => $prepared['originalUnitPrice'],
                    'discount_amount' => $prepared['discountAmount'],
                    'total_price' => $prepared['lineTotal'],
                ]);

                if (! $isOnlinePayment) {
                    $variant->decrement('stock', $prepared['quantity']);
                }
            }

            OrderTimeline::query()->create([
                'order_id' => $order->id,
                'status' => 'Pending',
                'occurred_at' => now(),
                'note_en' => 'Order received through the Lota Home online boutique.',
                'note_ar' => 'تم استلام طلبك بنجاح عبر متجر لؤطة هوم الإلكتروني.',
            ]);

            if (! $isOnlinePayment) {
                OrderTimeline::query()->create([
                    'order_id' => $order->id,
                    'status' => 'Confirmed',
                    'occurred_at' => now(),
                    'note_en' => 'Your order has been confirmed and is being prepared.',
                    'note_ar' => 'تم تأكيد طلبك وجارٍ تجهيزه بعناية.',
                ]);
            }

            self::saveAddress($customer, $address);

            // Initiate Paymob intention for card/wallet
            if ($isOnlinePayment) {
                try {
                    $order->load(['customer.addresses', 'items', 'timeline']);
                    $paymobResult = $this->paymobService->createIntention($order, $validated['paymentMethod'], $locale);
                } catch (\Throwable $e) {
                    Log::error('Failed to initiate Paymob payment intention', [
                        'order' => $order->order_number,
                        'message' => $e->getMessage(),
                    ]);

                    throw ValidationException::withMessages([
                        'paymentMethod' => $locale === 'ar'
                            ? 'تعذر بدء عملية الدفع الإلكتروني حاليًا، يرجى المحاولة مرة أخرى أو اختيار الدفع عند الاستلام.'
                            : 'Unable to initiate online payment at the moment. Please try again or choose Cash on Delivery.',
                    ]);
                }
            }

            return $order->load(['customer.addresses', 'items', 'timeline']);
        });

        $orderData = ApiTransformer::order($order);
        if ($paymobResult) {
            $orderData['paymentUrl'] = $paymobResult['payment_url'];
            $orderData['clientSecret'] = $paymobResult['client_secret'];
        }

        return response()->json([
            'success' => true,
            'data' => $orderData,
        ], 201);
    }

    /**
     * Backwards-compatible order detail endpoint.
     *
     * Public order lookups must use the opaque order number, never the
     * sequential database id. New clients should use lookup() explicitly.
     */
    public function show(string $orderNumber): JsonResponse
    {
        return $this->lookup($orderNumber);
    }

    /**
     * Retrieve a guest order using the order number shown to the customer.
     */
    public function lookup(string $orderNumber): JsonResponse
    {
        $orderNumber = strtoupper(trim($orderNumber));

        // LTA- (or legacy GZL-) plus seven randomly generated base-36 characters
        // is the public identifier accepted here. Rejecting numeric ids prevents
        // enumeration of orders through the guest-facing API.
        abort_unless(preg_match('/\A(LTA|GZL)-[A-Z0-9]{7}\z/', $orderNumber) === 1, 404);

        $order = Order::query()
            ->where('order_number', $orderNumber)
            ->with(['customer.addresses', 'items', 'timeline'])
            ->firstOrFail();

        return response()->json(['success' => true, 'data' => ApiTransformer::order($order)]);
    }

    private static function cleanPhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone) ?? '';
    }

    /** @param array<string, mixed> $address @param array<string, mixed> $customer */
    private static function addressSnapshot(array $address, array $customer, string $phone): array
    {
        return [
            'id' => isset($address['id']) ? (string) $address['id'] : '',
            'label' => $address['label'] ?? 'Home',
            'fullName' => $address['fullName'] ?? $customer['fullName'],
            'phone' => $address['phone'] ?? $phone,
            'country' => $address['country'] ?? 'Egypt',
            'city' => $address['city'],
            'area' => $address['area'],
            'street' => $address['street'],
            'building' => $address['building'],
            'floorApartment' => $address['floorApartment'],
            'details' => $address['details'] ?? null,
            'isDefault' => (bool) ($address['isDefault'] ?? false),
        ];
    }

    /** @param array<string, mixed> $address */
    private static function saveAddress(Customer $customer, array $address): void
    {
        if ($address['isDefault']) {
            $customer->addresses()->update(['is_default' => false]);
        }

        $existing = filled($address['id'])
            ? $customer->addresses()->whereKey($address['id'])->first()
            : null;
        $values = [
            'label' => $address['label'],
            'full_name' => $address['fullName'],
            'phone' => $address['phone'],
            'country' => $address['country'],
            'city' => $address['city'],
            'area' => $address['area'],
            'street' => $address['street'],
            'building' => $address['building'],
            'floor_apartment' => $address['floorApartment'],
            'details' => $address['details'],
            'is_default' => $address['isDefault'],
        ];

        $existing ? $existing->update($values) : $customer->addresses()->create($values);
    }

    private static function orderNumber(): string
    {
        do {
            $number = 'LTA-'.Str::upper(Str::random(7));
        } while (Order::query()->where('order_number', $number)->exists());

        return $number;
    }
}
