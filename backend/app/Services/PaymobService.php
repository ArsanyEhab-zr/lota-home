<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class PaymobService
{
    protected string $apiUrl;
    protected string $secretKey;
    protected string $publicKey;
    protected string $hmacSecret;
    protected int $cardIntegrationId;
    protected int $walletIntegrationId;

    public function __construct()
    {
        $this->apiUrl = rtrim((string) config('services.paymob.api_url', 'https://accept.paymob.com'), '/');
        $this->secretKey = (string) config('services.paymob.secret_key');
        $this->publicKey = (string) config('services.paymob.public_key');
        $this->hmacSecret = (string) config('services.paymob.hmac');
        $this->cardIntegrationId = (int) config('services.paymob.card_integration_id', 5929673);
        $this->walletIntegrationId = (int) config('services.paymob.wallet_integration_id', 5929672);
    }

    /**
     * Create a payment intention with Paymob Flash API.
     *
     * @param Order $order
     * @param string $paymentMethod 'card' | 'wallet'
     * @param string $locale 'ar' | 'en'
     * @return array{payment_url: string, client_secret: string, intention_id: string}
     */
    public function createIntention(Order $order, string $paymentMethod, string $locale = 'ar'): array
    {
        $integrationId = match ($paymentMethod) {
            'card' => $this->cardIntegrationId,
            'wallet' => $this->walletIntegrationId,
            default => throw new RuntimeException("Unsupported Paymob payment method: {$paymentMethod}"),
        };

        $amountCents = (int) round(((float) $order->total) * 100);

        // Prepare line items for Paymob
        $items = $order->items->map(function (OrderItem $item) use ($locale): array {
            $title = $locale === 'ar'
                ? ($item->product_title_ar ?: $item->product_title)
                : ($item->product_title ?: $item->product_title_ar);
            $variant = $locale === 'ar'
                ? ($item->variant_name_ar ?: $item->variant_name)
                : ($item->variant_name ?: $item->variant_name_ar);

            return [
                'name' => mb_substr($title ?: 'Gazelle Product', 0, 100),
                'amount' => (int) round(((float) $item->unit_price) * 100),
                'description' => mb_substr($variant ?: 'Standard', 0, 250),
                'quantity' => (int) $item->quantity,
            ];
        })->values()->all();

        if ((float) $order->delivery_fee > 0) {
            $items[] = [
                'name' => $locale === 'ar' ? 'رسوم التوصيل' : 'Delivery Fee',
                'amount' => (int) round(((float) $order->delivery_fee) * 100),
                'description' => 'Delivery shipping fee',
                'quantity' => 1,
            ];
        }

        // Customer & Billing details
        $customerSnapshot = (array) ($order->customer_snapshot ?? []);
        $addressSnapshot = (array) ($order->delivery_address_snapshot ?? []);

        $fullName = trim((string) ($customerSnapshot['fullName'] ?? 'Gazelle Customer'));
        $nameParts = explode(' ', $fullName, 2);
        $firstName = $nameParts[0] ?: 'Gazelle';
        $lastName = isset($nameParts[1]) && trim($nameParts[1]) !== '' ? trim($nameParts[1]) : 'Customer';

        $rawPhone = preg_replace('/\D+/', '', (string) ($customerSnapshot['phone'] ?? '01000000000')) ?: '01000000000';
        $phone = str_starts_with($rawPhone, '20') ? '+' . $rawPhone : '+20' . ltrim($rawPhone, '0');

        $email = filled($customerSnapshot['email'] ?? null)
            ? trim((string) $customerSnapshot['email'])
            : 'order_' . strtolower(str_replace('-', '_', $order->order_number)) . '@gazelleleathers-eg.com';

        $city = (string) ($addressSnapshot['city'] ?? 'Cairo');
        $street = (string) ($addressSnapshot['street'] ?? 'Street');
        $building = (string) ($addressSnapshot['building'] ?? 'Building');
        $floorApartment = (string) ($addressSnapshot['floorApartment'] ?? 'Apartment');

        $payload = [
            'amount' => $amountCents,
            'currency' => $order->currency ?: 'EGP',
            'payment_methods' => [$integrationId],
            'items' => $items,
            'billing_data' => [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'phone_number' => $phone,
                'email' => $email,
                'country' => 'EGY',
                'city' => $city,
                'state' => $city,
                'street' => $street,
                'building' => $building,
                'floor' => $floorApartment,
                'apartment' => $floorApartment,
                'postal_code' => '11511',
            ],
            'customer' => [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'phone' => $phone,
                'email' => $email,
            ],
            'special_reference' => $order->order_number,
            'notification_url' => url('/api/paymob/webhook'),
            'redirection_url' => url('/api/paymob/redirect?locale=' . $locale),
        ];

        $caBundle = config('services.paymob.ca_bundle');
        if ($caBundle && ! is_file($caBundle)) {
            throw new RuntimeException('Paymob CA bundle file is missing: '.$caBundle);
        }

        $response = Http::withOptions(['verify' => $caBundle ?: true])->withHeaders([
            'Authorization' => 'Token ' . $this->secretKey,
            'Content-Type' => 'application/json',
        ])->timeout(20)->post("{$this->apiUrl}/v1/intention/", $payload);

        if (!$response->successful()) {
            Log::error('Paymob intention creation failed', [
                'order' => $order->order_number,
                'status' => $response->status(),
                'response' => $response->json() ?? $response->body(),
            ]);

            throw new RuntimeException('Failed to initiate Paymob payment. Please check payment service configuration.');
        }

        $data = $response->json();
        $clientSecret = (string) ($data['client_secret'] ?? '');
        $intentionId = (string) ($data['id'] ?? '');

        if (!$clientSecret) {
            throw new RuntimeException('Paymob did not return a valid client secret.');
        }

        $paymentUrl = "https://accept.paymob.com/unifiedcheckout/?publicKey={$this->publicKey}&clientSecret={$clientSecret}";

        // Persist payment intention details on order
        $order->update([
            'payment_reference' => $intentionId,
            'payment_response' => [
                'intention_id' => $intentionId,
                'client_secret' => $clientSecret,
                'created_at' => now()->toIso8601String(),
                'payload' => $data,
            ],
        ]);

        return [
            'payment_url' => $paymentUrl,
            'client_secret' => $clientSecret,
            'intention_id' => $intentionId,
        ];
    }

    /**
     * Verify Paymob HMAC for transaction callbacks.
     */
    public function verifyHmac(array $data, ?string $receivedHmac): bool
    {
        if (empty($this->hmacSecret) || empty($receivedHmac)) {
            return false;
        }

        // Paymob standard 20 transaction keys in lexicographical order:
        $keys = [
            'amount_cents',
            'created_at',
            'currency',
            'error_occured',
            'has_parent_transaction',
            'id',
            'integration_id',
            'is_3d_secure',
            'is_auth',
            'is_capture',
            'is_refunded',
            'is_standalone_payment',
            'is_voided',
            'order_id', // or 'order.id'
            'owner',
            'pending',
            'source_data_pan', // or 'source_data.pan'
            'source_data_sub_type', // or 'source_data.sub_type'
            'source_data_type', // or 'source_data.type'
            'success',
        ];

        $concatenated = '';
        foreach ($keys as $key) {
            $value = match ($key) {
                'order_id' => $data['order']['id'] ?? $data['order_id'] ?? $data['order'] ?? '',
                'source_data_pan' => $data['source_data']['pan'] ?? $data['source_data_pan'] ?? $data['data_message'] ?? '',
                'source_data_sub_type' => $data['source_data']['sub_type'] ?? $data['source_data_sub_type'] ?? '',
                'source_data_type' => $data['source_data']['type'] ?? $data['source_data_type'] ?? '',
                default => $data[$key] ?? '',
            };

            if (is_bool($value)) {
                $value = $value ? 'true' : 'false';
            }

            $concatenated .= (string) $value;
        }

        $calculated = hash_hmac('sha512', $concatenated, $this->hmacSecret);

        return hash_equals($receivedHmac, $calculated);
    }

    /**
     * Mark order as successfully paid.
     */
    public function markOrderPaid(Order $order, string $transactionId, ?string $source = null, ?array $rawPayload = null): void
    {
        if ($order->payment_status === 'Paid') {
            return;
        }

        $existingResponse = (array) ($order->payment_response ?? []);
        $existingResponse['transaction_id'] = $transactionId;
        $existingResponse['paid_at'] = now()->toIso8601String();
        if ($source) {
            $existingResponse['source'] = $source;
        }
        if ($rawPayload) {
            $existingResponse['callback_payload'] = $rawPayload;
        }

        $order->update([
            'payment_status' => 'Paid',
            'status' => 'Confirmed',
            'payment_reference' => $transactionId,
            'payment_response' => $existingResponse,
        ]);

        $order->deductStockIfNeeded();

        $sourceNote = $source ? " ({$source})" : '';
        $order->timeline()->create([
            'order_id' => $order->id,
            'status' => 'Confirmed',
            'occurred_at' => now(),
            'note_en' => "Payment successfully received via Paymob (Txn: {$transactionId}){$sourceNote}.",
            'note_ar' => "تم تأكيد استلام الدفع بنجاح عبر Paymob (رقم المعاملة: {$transactionId}){$sourceNote}.",
        ]);
    }

    /**
     * Mark order as failed payment.
     */
    public function markOrderFailed(Order $order, string $transactionId, ?string $reason = null, ?array $rawPayload = null): void
    {
        if ($order->payment_status === 'Paid') {
            return;
        }

        $existingResponse = (array) ($order->payment_response ?? []);
        $existingResponse['failed_transaction_id'] = $transactionId;
        $existingResponse['failed_at'] = now()->toIso8601String();
        if ($reason) {
            $existingResponse['failure_reason'] = $reason;
        }
        if ($rawPayload) {
            $existingResponse['callback_payload'] = $rawPayload;
        }

        $order->update([
            'payment_status' => 'Failed',
            'status' => 'Cancelled',
            'payment_response' => $existingResponse,
        ]);
    }
}
