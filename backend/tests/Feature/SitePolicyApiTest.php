<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SitePolicyApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_the_editable_privacy_policy_in_the_requested_locale(): void
    {
        SiteSetting::query()->create([
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'en',
            'ar_enabled' => true,
            'en_enabled' => true,
        ]);

        $this->getJson('/api/policies/privacy-policy?locale=en')
            ->assertOk()
            ->assertJsonPath('data.key', 'privacy-policy')
            ->assertJsonPath('data.eyebrow', 'Legal & Privacy')
            ->assertJsonPath('data.title', 'Privacy Policy')
            ->assertJsonPath('data.lastUpdatedAt', '2026-09-02')
            ->assertJsonPath('data.sections.0.title', '1. Scope of this policy')
            ->assertJsonPath('data.contentLocale', 'en')
            ->assertJsonPath('data.direction', 'ltr');
    }

    public function test_it_falls_back_to_the_enabled_policy_language(): void
    {
        SiteSetting::query()->create([
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => false,
        ]);

        $this->getJson('/api/policies/delivery-shipping-policy?locale=en')
            ->assertOk()
            ->assertJsonPath('data.key', 'delivery-shipping-policy')
            ->assertJsonPath('data.contentLocale', 'ar')
            ->assertJsonPath('data.direction', 'rtl')
            ->assertJsonCount(7, 'data.sections');
    }

    public function test_it_only_exposes_the_supported_public_policy_pages(): void
    {
        $this->getJson('/api/policies/terms-and-conditions')
            ->assertNotFound();
    }
}
