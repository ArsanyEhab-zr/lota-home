<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SiteSettingsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_image_urls_for_the_host_that_served_the_api(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'logo_path' => 'site/logo.webp',
        ]);

        $this->getJson('http://127.0.0.1:8000/api/site-settings')
            ->assertOk()
            ->assertJsonPath('data.logo', 'http://127.0.0.1:8000/storage/site/logo.webp');
    }

    public function test_it_returns_editable_bilingual_payment_method_settings(): void
    {
        SiteSetting::query()->create([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'payment_methods' => [
                [
                    'id' => 'card',
                    'enabled' => true,
                    'name_ar' => 'بطاقة بنكية',
                    'name_en' => 'Debit / Credit Card',
                    'description_ar' => 'دفع آمن وفوري.',
                    'description_en' => 'Secure instant checkout.',
                ],
                [
                    'id' => 'wallet',
                    'enabled' => false,
                    'name_ar' => 'محفظة إلكترونية',
                    'name_en' => 'Mobile Wallet',
                    'description_ar' => 'تحويل فوري.',
                    'description_en' => 'Instant transfer.',
                ],
                [
                    'id' => 'cod',
                    'enabled' => true,
                    'name_ar' => 'الدفع عند الاستلام',
                    'name_en' => 'Cash on Delivery',
                    'description_ar' => 'ادفع عند استلام الطلب.',
                    'description_en' => 'Pay when your order is delivered.',
                ],
            ],
        ]);

        $this->getJson('/api/site-settings?locale=ar')
            ->assertOk()
            ->assertJsonPath('data.paymentMethods.0.id', 'card')
            ->assertJsonPath('data.paymentMethods.0.enabled', true)
            ->assertJsonPath('data.paymentMethods.0.availableForCheckout', true)
            ->assertJsonPath('data.paymentMethods.0.name', 'بطاقة بنكية')
            ->assertJsonPath('data.paymentMethods.0.description', 'دفع آمن وفوري.')
            ->assertJsonPath('data.paymentMethods.1.id', 'wallet')
            ->assertJsonPath('data.paymentMethods.1.enabled', false)
            ->assertJsonPath('data.paymentMethods.1.availableForCheckout', false)
            ->assertJsonPath('data.paymentMethods.1.nameEn', 'Mobile Wallet')
            ->assertJsonPath('data.paymentMethods.2.id', 'cod')
            ->assertJsonPath('data.paymentMethods.2.availableForCheckout', true);
    }

    public function test_it_returns_the_store_address_with_contact_settings(): void
    {
        SiteSetting::query()->create([
            'brand_name_en' => 'Lota Home',
            'address' => 'Egypt , Alexandria, Egypt, 21524',
        ]);

        $this->getJson('/api/site-settings')
            ->assertOk()
            ->assertJsonPath('data.address', 'Egypt , Alexandria, Egypt, 21524');
    }

    public function test_it_hides_hero_and_about_images_when_disabled(): void
    {
        SiteSetting::query()->create([
            'brand_name_en' => 'Lota Home',
            'hero_image_path' => 'site/hero.webp',
            'about_home_primary_image_path' => 'site/about-primary.webp',
            'about_home_secondary_image_path' => 'site/about-secondary.webp',
            'about_page_image_path' => 'site/about-page.webp',
            'show_hero_image' => false,
            'show_about_images' => false,
        ]);

        $this->getJson('/api/home?locale=en')
            ->assertOk()
            ->assertJsonPath('data.hero.showImage', false)
            ->assertJsonPath('data.hero.image', null)
            ->assertJsonPath('data.aboutHome.showImages', false)
            ->assertJsonPath('data.aboutHome.primaryImage', null)
            ->assertJsonPath('data.aboutHome.secondaryImage', null)
            ->assertJsonPath('data.about.showImages', false)
            ->assertJsonPath('data.about.primaryImage', null)
            ->assertJsonPath('data.about.secondaryImage', null)
            ->assertJsonPath('data.aboutPage.showImage', false)
            ->assertJsonPath('data.aboutPage.image', null);
    }
}
