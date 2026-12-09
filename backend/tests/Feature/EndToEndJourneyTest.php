<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class EndToEndJourneyTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_to_cod_checkout_and_persisted_order_loop(): void
    {
        $this->assertSame('sqlite', config('database.default'));
        $this->assertSame(':memory:', config('database.connections.sqlite.database'));
        $category = Category::create(['slug' => 'e2e-category', 'name_en' => 'E2E Category', 'name_ar' => 'قسم الاختبار', 'is_active' => true]);
        $product = Product::create(['category_id' => $category->id, 'slug' => 'e2e-cushion', 'title_en' => 'E2E Cushion', 'title_ar' => 'وسادة', 'price' => 250, 'currency' => 'EGP', 'is_active' => true]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'E2E-001', 'stock' => 10, 'is_active' => true]);
        SiteSetting::create(['brand_name_en' => 'Lota Home', 'currency' => 'EGP', 'free_shipping_enabled' => true, 'free_shipping_threshold' => 500, 'delivery_fee' => 75, 'payment_methods' => [['id' => 'cod', 'enabled' => true]]]);

        $this->getJson('/api/products/e2e-cushion?locale=en')->assertOk()->assertJsonPath('data.id', (string) $product->id)->assertJsonPath('data.price', 250);
        $this->getJson('/api/site-settings?locale=en')->assertOk()->assertJsonPath('data.shipping.freeThreshold', 500);
        $response = $this->postJson('/api/orders', [
            'customer' => ['fullName' => 'E2E Customer', 'phone' => '01001234567', 'email' => 'e2e@example.test'],
            'deliveryAddress' => ['city' => 'Cairo', 'area' => 'Maadi', 'street' => 'Street 9', 'building' => '10', 'floorApartment' => '4A'],
            'items' => [['productId' => (string) $product->id, 'variantId' => (string) $variant->id, 'quantity' => 2]],
            'paymentMethod' => 'cod', 'orderNotes' => 'E2E loop verification',
        ])->assertCreated()->assertJsonPath('data.total', 500)->assertJsonPath('data.deliveryFee', 0)->assertJsonPath('data.status', 'Confirmed');
        $number = $response->json('data.orderNumber');
        $this->assertMatchesRegularExpression('/^LTA-[A-Z0-9]{7}$/', $number);
        $order = Order::where('order_number', $number)->firstOrFail();
        $this->assertDatabaseHas('orders', ['id' => $order->id, 'subtotal' => 500, 'total' => 500, 'delivery_fee' => 0, 'payment_method' => 'cod', 'order_notes' => 'E2E loop verification']);
        $this->assertDatabaseHas('order_items', ['order_id' => $order->id, 'product_id' => $product->id, 'quantity' => 2, 'unit_price' => 250]);
        $this->assertSame('E2E Customer', $order->customer_snapshot['fullName']);
        $this->assertSame('Cairo', $order->delivery_address_snapshot['city']);
        $this->assertSame(8, $variant->fresh()->stock);
        $this->assertNotNull($order->stock_deducted_at);
        $this->getJson('/api/orders/lookup/'.$number)->assertOk()->assertJsonPath('data.total', 500)->assertJsonPath('data.items.0.quantity', 2);
    }

    public function test_duplicate_lines_cannot_oversell_stock(): void
    {
        $product = Product::create(['slug' => 'duplicate', 'title_en' => 'Duplicate', 'price' => 250]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'DUP-1', 'stock' => 3]);
        $line = ['productId' => (string) $product->id, 'variantId' => (string) $variant->id, 'quantity' => 2];
        $this->postJson('/api/orders', [
            'customer' => ['fullName' => 'Test', 'phone' => '01001234567'],
            'deliveryAddress' => ['city' => 'Cairo', 'area' => 'Maadi', 'street' => '9', 'building' => '1', 'floorApartment' => '2'],
            'items' => [$line, $line], 'paymentMethod' => 'cod',
        ])->assertUnprocessable()->assertJsonValidationErrors('items.0.variantId');
        $this->assertSame(3, $variant->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_hidden_category_is_not_exposed_by_catalog(): void
    {
        $category = Category::create(['slug' => 'hidden', 'name_en' => 'Hidden', 'is_active' => false]);
        Product::create(['slug' => 'visible', 'title_en' => 'Visible', 'price' => 250, 'category_id' => $category->id]);
        $this->getJson('/api/products/visible?locale=en')->assertOk()->assertJsonPath('data.category', '');
        $this->getJson('/api/products?category=hidden')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_untrusted_payment_callbacks_do_not_change_orders(): void
    {
        $order = Order::create(['customer_snapshot' => [], 'delivery_address_snapshot' => [], 'order_number' => 'LTA-TEST123', 'subtotal' => 250, 'total' => 250,
            'currency' => 'EGP', 'payment_method' => 'card', 'payment_status' => 'Pending', 'status' => 'Pending']);
        $this->get('/api/paymob/redirect?special_reference=LTA-TEST123&success=true&id=123')->assertRedirect();
        $this->assertSame('Pending', $order->fresh()->payment_status);
        config(['services.paymob.hmac' => null]);
        $this->postJson('/api/paymob/webhook', ['obj' => ['special_reference' => 'LTA-TEST123', 'success' => true]])->assertStatus(503);
        config(['services.paymob.hmac' => 'test-secret']);
        $this->postJson('/api/paymob/webhook?hmac=invalid', ['obj' => ['special_reference' => 'LTA-TEST123', 'success' => true]])->assertForbidden();
        $this->assertSame('Pending', $order->fresh()->payment_status);
    }

    public function test_payment_cannot_deduct_unavailable_stock(): void
    {
        $product = Product::create(['slug' => 'sold', 'title_en' => 'Sold', 'price' => 250]);
        $variant = ProductVariant::create(['product_id' => $product->id, 'sku' => 'SOLD-1', 'stock' => 1]);
        $order = Order::create(['customer_snapshot' => [], 'delivery_address_snapshot' => [], 'order_number' => 'LTA-SOLD123', 'subtotal' => 500, 'total' => 500,
            'currency' => 'EGP', 'payment_method' => 'card', 'payment_status' => 'Pending', 'status' => 'Pending']);
        $order->items()->create(['product_id' => $product->id, 'product_variant_id' => $variant->id,
            'product_title' => 'Sold', 'quantity' => 2, 'unit_price' => 250, 'total_price' => 500]);
        try {
            $order->update(['payment_status' => 'Paid', 'status' => 'Confirmed']);
            $this->fail('Insufficient stock must reject confirmation.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items', $exception->errors());
        }
        $this->assertSame(1, $variant->fresh()->stock);
        $this->assertSame('Pending', $order->fresh()->payment_status);
        $this->assertNull($order->fresh()->stock_deducted_at);
    }
    public function test_frontend_cors_preflight_allows_json_checkout(): void
    {
        $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type',
        ])->options('/api/orders')->assertSuccessful()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

}
