<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DeliveryCitiesApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_site_settings_returns_only_active_delivery_cities_in_the_requested_language(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => true,
            'delivery_cities' => [
                ['value' => 'Cairo', 'name_ar' => 'القاهرة', 'name_en' => 'Cairo', 'is_active' => true, 'delivery_fee' => 85],
                ['value' => 'Giza', 'name_ar' => 'الجيزة', 'name_en' => 'Giza', 'is_active' => false],
                ['value' => 'Luxor', 'name_ar' => 'الأقصر', 'name_en' => 'Luxor', 'is_active' => true],
            ],
        ]);

        $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonCount(2, 'data.deliveryCities')
            ->assertJsonPath('data.deliveryCities.0.value', 'Cairo')
            ->assertJsonPath('data.deliveryCities.0.label', 'Cairo')
            ->assertJsonPath('data.deliveryCities.0.deliveryFee', 85)
            ->assertJsonPath('data.deliveryCities.1.value', 'Luxor')
            ->assertJsonPath('data.deliveryCities.1.nameAr', 'الأقصر');

        $this->getJson('/api/site-settings?locale=ar')
            ->assertOk()
            ->assertJsonPath('data.deliveryCities.0.label', 'القاهرة');
    }

    public function test_legacy_site_settings_keep_the_existing_checkout_city_options(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => true,
        ]);

        $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonCount(7, 'data.deliveryCities')
            ->assertJsonPath('data.deliveryCities.0.value', 'Cairo')
            ->assertJsonPath('data.deliveryCities.6.value', 'Other')
            ->assertJsonPath('data.deliveryCities.6.label', 'Other Governorate');
    }
}
