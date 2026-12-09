<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_accepts_enabled_card_and_wallet_with_paymob_and_defers_stock_deduction(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'payment_methods' => [
                [
                    'id' => 'card',
                    'enabled' => true,
                    'name_ar' => 'Card',
                    'name_en' => 'Debit / Credit Card',
                    'description_ar' => 'Card payment.',
                    'description_en' => 'Secure instant checkout.',
                ],
                [
                    'id' => 'cod',
                    'enabled' => true,
                    'name_ar' => 'Cash on delivery',
                    'name_en' => 'Cash on Delivery',
                    'description_ar' => 'Pay on delivery.',
                    'description_en' => 'Pay on delivery.',
                ],
                [
                    'id' => 'wallet',
                    'enabled' => true,
                    'name_ar' => 'Wallet',
                    'name_en' => 'Mobile Wallet',
                    'description_ar' => 'Wallet payment.',
                    'description_en' => 'Instant transfer.',
                ],
            ],
        ]);

        $product = Product::create(['slug' => 'online-payment', 'title_en' => 'Online product', 'title_ar' => 'منتج', 'price' => 250, 'currency' => 'EGP']);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'ONLINE-001', 'stock' => 10]);
        $mock = \Mockery::mock(\App\Services\PaymobService::class);
        foreach (['card', 'wallet'] as $method) {
            $mock->shouldReceive('createIntention')->once()
                ->with(\Mockery::type(Order::class), $method, 'en')
                ->andReturn(['payment_url' => 'https://example.test/pay/'.$method, 'client_secret' => 'test-secret']);
        }
        $this->app->instance(\App\Services\PaymobService::class, $mock);

        $basePayload = [
            'customer' => [
                'fullName' => 'Test Customer',
                'phone' => '+20 100 123 4567',
            ],
            'deliveryAddress' => [
                'city' => 'Cairo',
                'area' => 'Maadi',
                'street' => 'Street 9',
                'building' => '10',
                'floorApartment' => '4A',
            ],
            'items' => [[
                'productId' => (string) $product->id,
                'variantId' => (string) $variant->id,
                'quantity' => 1,
            ]],
        ];

        foreach (['card', 'wallet'] as $paymentMethod) {
            $response = $this->postJson('/api/orders?locale=en', [...$basePayload, 'paymentMethod' => $paymentMethod])
                ->assertCreated()->assertJsonPath('data.paymentUrl', 'https://example.test/pay/'.$paymentMethod);
            $order = Order::where('order_number', $response->json('data.orderNumber'))->firstOrFail();
            $this->assertSame('Pending', $order->payment_status);
            $this->assertNull($order->stock_deducted_at);
            $this->assertSame(10, $variant->fresh()->stock);
        }

        $this->assertDatabaseCount('orders', 2);
    }

    public function test_it_looks_up_an_order_by_case_insensitive_order_number(): void
    {
        $order = $this->createOrderForLookup('LTA-ABC1234');

        $this->getJson('/api/orders/lookup/lta-abc1234')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', (string) $order->id)
            ->assertJsonPath('data.orderNumber', 'LTA-ABC1234')
            ->assertJsonPath('data.customer.fullName', 'Lookup Customer')
            ->assertJsonPath('data.deliveryAddress.city', 'Cairo')
            ->assertJsonPath('data.status', 'Confirmed');
    }

    public function test_it_does_not_allow_public_order_lookup_by_database_id(): void
    {
        $order = $this->createOrderForLookup('LTA-DEF5678');

        $this->getJson("/api/orders/{$order->id}")
            ->assertNotFound();
    }

    public function test_legacy_order_lookup_falls_back_to_the_linked_customer_and_address(): void
    {
        $customer = Customer::query()->create([
            'full_name' => 'Legacy Customer',
            'phone' => '201112223333',
            'email' => 'legacy@example.com',
        ]);
        $customer->addresses()->create([
            'label' => 'Home',
            'full_name' => 'Legacy Customer',
            'phone' => '201112223333',
            'country' => 'Egypt',
            'city' => 'Alexandria',
            'area' => 'Stanley',
            'street' => 'Corniche Road',
            'building' => '12',
            'floor_apartment' => '3B',
            'is_default' => true,
        ]);
        Order::query()->create([
            'customer_id' => $customer->id,
            'order_number' => 'GZL-LEGACY1',
            'customer_snapshot' => [],
            'delivery_address_snapshot' => [],
            'subtotal' => 100,
            'delivery_fee' => 50,
            'total' => 150,
            'currency' => 'EGP',
            'payment_method' => 'cod',
            'payment_status' => 'Pending',
            'status' => 'Confirmed',
        ]);

        $this->getJson('/api/orders/lookup/GZL-LEGACY1')
            ->assertOk()
            ->assertJsonPath('data.customer.fullName', 'Legacy Customer')
            ->assertJsonPath('data.customer.phone', '201112223333')
            ->assertJsonPath('data.customer.email', 'legacy@example.com')
            ->assertJsonPath('data.deliveryAddress.city', 'Alexandria')
            ->assertJsonPath('data.deliveryAddress.street', 'Corniche Road')
            ->assertJsonPath('data.discountTotal', null);
    }

    public function test_it_returns_not_found_for_unknown_or_malformed_order_numbers(): void
    {
        $this->getJson('/api/orders/lookup/LTA-ZYX9876')
            ->assertNotFound();

        $this->getJson('/api/orders/lookup/123')
            ->assertNotFound();
    }

    public function test_orders_cannot_be_listed_by_phone_or_accessed_through_otp(): void
    {
        $this->createOrderForLookup('LTA-DEF5678');

        // POST /orders remains available to place an order, so an attempted
        // phone-based GET correctly fails with 405 rather than leaking data.
        $this->getJson('/api/orders?phone=201001234567')
            ->assertMethodNotAllowed();

        $this->postJson('/api/otp/send', ['phone' => '201001234567'])
            ->assertNotFound();
        $this->postJson('/api/otp/verify', ['phone' => '201001234567', 'code' => '1234'])
            ->assertNotFound();
    }

    public function test_it_calculates_order_totals_on_the_server_and_decrements_stock(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'currency' => 'SAR',
            'free_shipping_threshold' => 3000,
            'delivery_fee' => 100,
            'payment_methods' => [[
                'id' => 'cod',
                'enabled' => true,
                'name_ar' => 'الدفع عند الاستلام',
                'name_en' => 'Cash on Delivery',
                'description_ar' => 'ادفع نقدًا عند الاستلام.',
                'description_en' => 'Pay in cash on delivery.',
            ]],
        ]);

        $product = Product::query()->create([
            'slug' => 'order-test-product',
            'title_ar' => 'Order test product Arabic',
            'title_en' => 'Order test product',
            'price' => 1200,
            'compare_at_price' => 1500,
            'currency' => 'EGP',
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'name_ar' => 'Standard Arabic',
            'name_en' => 'Standard',
            'color_ar' => 'Black Arabic',
            'color_en' => 'Black',
            'color_hex' => '#000000',
            'sku' => 'ORDER-TEST-001',
            'stock' => 5,
        ]);

        $oldColor = ProductVariant::query()->create([
            'product_id' => $product->id,
            'color_en' => 'Brown',
            'sku' => 'ORDER-TEST-OLD-COLOR',
            'stock' => 5,
            'sort_order' => 2,
        ]);

        $orderPayload = [
            'customer' => [
                'fullName' => 'Test Customer',
                'phone' => '+20 100 123 4567',
                'email' => 'customer@example.com',
            ],
            'deliveryAddress' => [
                'label' => 'Home',
                'city' => 'Cairo',
                'area' => 'Maadi',
                'street' => 'Street 9',
                'building' => '10',
                'floorApartment' => '4A',
                'isDefault' => true,
            ],
            'items' => [[
                'productId' => (string) $product->id,
                'variantId' => (string) $variant->id,
                'quantity' => 2,
            ]],
            'paymentMethod' => 'cod',
        ];

        $this->postJson('/api/orders', [
            ...$orderPayload,
            'items' => [[
                'productId' => (string) $product->id,
                'variantId' => (string) $oldColor->id,
                'quantity' => 1,
            ]],
        ])->assertUnprocessable();

        $response = $this->postJson('/api/orders', $orderPayload);

        $response
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.subtotal', 2400)
            ->assertJsonPath('data.discountTotal', 600)
            ->assertJsonPath('data.deliveryFee', 100)
            ->assertJsonPath('data.total', 2500)
            ->assertJsonPath('data.currency', 'SAR')
            ->assertJsonPath('data.status', 'Confirmed')
            ->assertJsonPath('data.items.0.quantity', 2)
            ->assertJsonPath('data.items.0.variantName', 'Black')
            ->assertJsonPath('data.items.0.variantNameAr', 'Black Arabic')
            ->assertJsonPath('data.items.0.originalUnitPrice', 1500)
            ->assertJsonPath('data.items.0.discountAmount', 600);

        $orderNumber = (string) $response->json('data.orderNumber');

        SiteSetting::query()->update(['currency' => 'EGP']);

        $this->getJson("/api/orders/lookup/{$orderNumber}")
            ->assertOk()
            ->assertJsonPath('data.currency', 'SAR');

        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 3,
        ]);
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseHas('orders', ['currency' => 'SAR']);
        $this->assertDatabaseHas('orders', ['discount_total' => 600]);
        $this->assertDatabaseHas('order_items', [
            'color_name' => 'Black',
            'color_name_ar' => 'Black Arabic',
            'original_unit_price' => 1500,
            'discount_amount' => 600,
        ]);
        $this->assertDatabaseCount('order_items', 1);
        $this->assertDatabaseCount('order_timelines', 2);

        $order = Order::query()->where('order_number', $orderNumber)->firstOrFail();
        $order->update(['status' => 'Cancelled']);

        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 5]);
        $this->assertNotNull($order->fresh()->stock_restored_at);

        // Reopening reserves the same units; cancelling again returns them once.
        $order->update(['status' => 'Confirmed']);
        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 3]);
        $this->assertNull($order->fresh()->stock_restored_at);

        $order->update(['status' => 'Cancelled']);
        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 5]);

        $variant->update(['stock' => 1]);
        $timelineCount = $order->timeline()->count();

        try {
            $order->update(['status' => 'Preparing']);
            $this->fail('Reopening a cancelled order must fail when stock is insufficient.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'Cancelled']);
        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 1]);
        $this->assertNotNull($order->fresh()->stock_restored_at);
        $this->assertSame($timelineCount, $order->timeline()->count());
    }

    public function test_card_payment_does_not_decrement_stock_until_payment_status_is_paid(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'currency' => 'EGP',
            'free_shipping_threshold' => 3000,
            'delivery_fee' => 100,
            'payment_methods' => [[
                'id' => 'card',
                'enabled' => true,
                'name_ar' => 'البطاقة البنكية',
                'name_en' => 'Credit / Debit Card',
                'description_ar' => 'ادفع بأمان.',
                'description_en' => 'Pay securely.',
            ]],
        ]);

        $product = Product::query()->create([
            'slug' => 'card-test-product',
            'title_ar' => 'Card Product Ar',
            'title_en' => 'Card Product',
            'price' => 500,
            'currency' => 'EGP',
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'name_ar' => 'Variant Ar',
            'name_en' => 'Variant En',
            'color_ar' => 'Blue Ar',
            'color_en' => 'Blue',
            'sku' => 'CARD-TEST-001',
            'stock' => 5,
        ]);

        $mockPaymob = \Mockery::mock(\App\Services\PaymobService::class);
        $mockPaymob->shouldReceive('createIntention')
            ->once()
            ->andReturn([
                'client_secret' => 'mock_secret_123',
                'payment_url' => 'https://accept.paymob.com/unifiedcheckout/?mock=1',
            ]);
        $this->app->instance(\App\Services\PaymobService::class, $mockPaymob);

        $orderPayload = [
            'customer' => [
                'fullName' => 'Card Customer',
                'phone' => '+20 100 999 8888',
                'email' => 'card@example.com',
            ],
            'deliveryAddress' => [
                'label' => 'Home',
                'city' => 'Cairo',
                'area' => 'Zamalek',
                'street' => '26 July St',
                'building' => '5',
                'floorApartment' => '2B',
                'isDefault' => true,
            ],
            'items' => [[
                'productId' => (string) $product->id,
                'variantId' => (string) $variant->id,
                'quantity' => 2,
            ]],
            'paymentMethod' => 'card',
        ];

        $response = $this->postJson('/api/orders', $orderPayload);
        $response->assertCreated();

        $orderNumber = (string) $response->json('data.orderNumber');
        $order = Order::query()->where('order_number', $orderNumber)->firstOrFail();

        // 1. Stock MUST NOT be decreased upon checkout
        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 5,
        ]);
        $this->assertNull($order->stock_deducted_at);
        $this->assertSame('Pending', $order->payment_status);

        // 2. When payment status becomes Paid, stock MUST be decreased
        $order->update(['payment_status' => 'Paid']);

        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 3,
        ]);
        $this->assertNotNull($order->fresh()->stock_deducted_at);

        // 3. If later cancelled, stock is restored
        $order->update(['status' => 'Cancelled']);
        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 5,
        ]);
        $this->assertNotNull($order->fresh()->stock_restored_at);
    }

    private function createOrderForLookup(string $orderNumber): Order
    {
        return Order::query()->create([
            'order_number' => $orderNumber,
            'customer_snapshot' => [
                'fullName' => 'Lookup Customer',
                'phone' => '201001234567',
                'email' => 'lookup@example.com',
            ],
            'delivery_address_snapshot' => [
                'label' => 'Home',
                'fullName' => 'Lookup Customer',
                'phone' => '201001234567',
                'country' => 'Egypt',
                'city' => 'Cairo',
                'area' => 'Maadi',
                'street' => 'Street 9',
                'building' => '10',
                'floorApartment' => '4A',
                'isDefault' => true,
            ],
            'subtotal' => 100,
            'delivery_fee' => 0,
            'total' => 100,
            'currency' => 'EGP',
            'payment_method' => 'cod',
            'payment_status' => 'Pending',
            'status' => 'Confirmed',
        ]);
    }
}
