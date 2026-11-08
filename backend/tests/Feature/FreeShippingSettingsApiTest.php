<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FreeShippingSettingsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_disabling_free_shipping_keeps_the_delivery_fee_above_the_threshold(): void
    {
        $this->createSettings([
            'free_shipping_enabled' => false,
            'free_shipping_threshold' => 1000,
            'delivery_fee' => 75,
            'delivery_cities' => [
                ['value' => 'Cairo', 'name_ar' => 'Cairo', 'name_en' => 'Cairo', 'is_active' => true, 'delivery_fee' => 75],
                ['value' => 'Giza', 'name_ar' => 'Giza', 'name_en' => 'Giza', 'is_active' => true, 'delivery_fee' => 140],
                ['value' => 'Alexandria', 'name_ar' => 'Alexandria', 'name_en' => 'Alexandria', 'is_active' => false, 'delivery_fee' => 200],
            ],
        ]);

        $product = Product::query()->create([
            'slug' => 'free-shipping-toggle-product',
            'title_ar' => 'Free shipping toggle product',
            'title_en' => 'Free shipping toggle product',
            'price' => 1200,
            'currency' => 'EGP',
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'name_ar' => 'Standard',
            'name_en' => 'Standard',
            'sku' => 'FREE-SHIPPING-TOGGLE-001',
            'stock' => 2,
        ]);

        $payload = [
            'customer' => [
                'fullName' => 'Free Shipping Test Customer',
                'phone' => '+20 100 123 4567',
                'email' => 'free-shipping@example.com',
            ],
            'deliveryAddress' => [
                'label' => 'Home',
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
            'paymentMethod' => 'cod',
        ];

        $this->postJson('/api/orders', [
            ...$payload,
            'deliveryAddress' => [...$payload['deliveryAddress'], 'city' => 'Alexandria'],
        ])->assertUnprocessable()->assertJsonValidationErrors('deliveryAddress.city');

        $this->postJson('/api/orders', $payload)
            ->assertCreated()
            ->assertJsonPath('data.subtotal', 1200)
            ->assertJsonPath('data.deliveryFee', 75)
            ->assertJsonPath('data.total', 1275);

        $this->postJson('/api/orders', [
            ...$payload,
            'deliveryAddress' => [...$payload['deliveryAddress'], 'city' => 'Giza'],
        ])->assertCreated()
            ->assertJsonPath('data.deliveryFee', 140)
            ->assertJsonPath('data.total', 1340);
    }

    public function test_site_settings_api_exposes_the_free_shipping_toggle_as_a_boolean(): void
    {
        $this->createSettings([
            'free_shipping_enabled' => false,
        ]);

        $response = $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonPath('data.shipping.freeShippingEnabled', false);

        $this->assertIsBool($response->json('data.shipping.freeShippingEnabled'));
    }

    public function test_legacy_or_null_free_shipping_setting_is_treated_as_enabled(): void
    {
        // Existing settings that predate the column receive the migration
        // default, while a null attribute remains compatible at the model
        // boundary for old records/serialized settings.
        $settings = $this->createSettings();

        $this->assertTrue($settings->fresh()->isFreeShippingEnabled());
        $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonPath('data.shipping.freeShippingEnabled', true);

        $legacySettings = new SiteSetting;
        $legacySettings->free_shipping_enabled = null;

        $this->assertTrue($legacySettings->isFreeShippingEnabled());
    }

    /** @param array<string, mixed> $attributes */
    private function createSettings(array $attributes = []): SiteSetting
    {
        return SiteSetting::query()->create([
            'brand_name_ar' => 'Gazelle Arabic',
            'brand_name_en' => 'Gazelle',
            'free_shipping_threshold' => 3000,
            'delivery_fee' => 100,
            'payment_methods' => [[
                'id' => 'cod',
                'enabled' => true,
                'name_ar' => 'Cash on delivery',
                'name_en' => 'Cash on Delivery',
                'description_ar' => 'Pay on delivery.',
                'description_en' => 'Pay on delivery.',
            ]],
            ...$attributes,
        ]);
    }
}
