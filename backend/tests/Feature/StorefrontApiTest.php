<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_disabled_site_language_uses_the_enabled_language_for_api_content(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => false,
        ]);

        $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonPath('data.brandName', 'لؤطة هوم')
            ->assertJsonPath('data.requestedLocale', 'ar')
            ->assertJsonPath('data.enabledLocales.0', 'ar')
            ->assertJsonCount(1, 'data.enabledLocales');
    }
}
