<?php

namespace Tests\Feature;

use App\Models\Collection;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_disabled_site_language_uses_the_enabled_language_for_api_content(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'غزال',
            'brand_name_en' => 'Gazelle',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => false,
        ]);

        $this->getJson('/api/site-settings?locale=en')
            ->assertOk()
            ->assertJsonPath('data.brandName', 'غزال')
            ->assertJsonPath('data.requestedLocale', 'ar')
            ->assertJsonPath('data.enabledLocales.0', 'ar')
            ->assertJsonCount(1, 'data.enabledLocales');
    }

    public function test_collection_summaries_strip_rich_text_markup(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'غزال',
            'brand_name_en' => 'Gazelle',
            'default_locale' => 'en',
            'ar_enabled' => true,
            'en_enabled' => true,
        ]);

        Collection::query()->create([
            'slug' => 'heritage',
            'title_en' => 'Heritage Line',
            'description_en' => '<p>Hand-finished <strong>leather</strong> pieces.</p>',
            'description_ar' => '<p></p>',
        ]);

        $this->getJson('/api/collections?locale=en')
            ->assertOk()
            ->assertJsonPath('data.0.description', 'Hand-finished leather pieces.')
            ->assertJsonPath('data.0.descriptionAr', '');
    }
}
