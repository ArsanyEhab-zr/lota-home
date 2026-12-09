<?php

namespace App\Models;

use App\Concerns\ConvertsUploadsToWebp;
use App\Support\DeliveryCities;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use ConvertsUploadsToWebp;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'ar_enabled' => 'boolean',
            'en_enabled' => 'boolean',
            'show_hero_image' => 'boolean',
            'show_about_images' => 'boolean',
            'free_shipping_enabled' => 'boolean',
            'free_shipping_threshold' => 'decimal:2',
            'delivery_fee' => 'decimal:2',
            'payment_methods' => 'array',
            'delivery_cities' => 'array',
            'navigation_ar' => 'array',
            'navigation_en' => 'array',
            'hero_ar' => 'array',
            'hero_en' => 'array',
            'about_home_ar' => 'array',
            'about_home_en' => 'array',
            'about_page_ar' => 'array',
            'about_page_en' => 'array',
            'contact_ar' => 'array',
            'contact_en' => 'array',
            'footer_ar' => 'array',
            'footer_en' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (self $settings): void {
            // A storefront must always have one usable language.
            if (! $settings->ar_enabled && ! $settings->en_enabled) {
                $keepArabic = $settings->exists
                    ? (bool) $settings->getOriginal('ar_enabled')
                    : true;

                $settings->ar_enabled = $keepArabic;
                $settings->en_enabled = ! $keepArabic;
            }

            if ($settings->default_locale === 'ar' && ! $settings->ar_enabled) {
                $settings->default_locale = 'en';
            }

            if ($settings->default_locale === 'en' && ! $settings->en_enabled) {
                $settings->default_locale = 'ar';
            }
        });
    }

    public static function current(): self
    {
        return static::query()->firstOrCreate([], [
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'default_locale' => 'ar',
            'address' => 'Egypt , Alexandria, Egypt, 21524',
            'free_shipping_enabled' => true,
            'delivery_cities' => DeliveryCities::defaults(),
        ]);
    }

    /**
     * Older setting records created before the delivery toggle was added keep
     * their original free-shipping behaviour until the migration is applied.
     */
    public function isFreeShippingEnabled(): bool
    {
        return $this->free_shipping_enabled ?? true;
    }

    /**
     * Records created before the image-visibility controls were added should
     * keep showing their existing images until an administrator opts out.
     */
    public function shouldShowHeroImage(): bool
    {
        return $this->show_hero_image ?? true;
    }

    public function shouldShowAboutImages(): bool
    {
        return $this->show_about_images ?? true;
    }

    /** @return array<int, string> */
    public function enabledLocales(): array
    {
        $locales = [];

        if ($this->ar_enabled) {
            $locales[] = 'ar';
        }

        if ($this->en_enabled) {
            $locales[] = 'en';
        }

        return $locales ?: ['ar'];
    }

    public function effectiveLocale(?string $requested): string
    {
        $requested = in_array($requested, ['ar', 'en'], true) ? $requested : $this->default_locale;

        return in_array($requested, $this->enabledLocales(), true)
            ? $requested
            : (in_array($this->default_locale, $this->enabledLocales(), true) ? $this->default_locale : $this->enabledLocales()[0]);
    }

    protected function webpFields(): array
    {
        return [
            'logo_path',
            'hero_image_path',
            'about_home_primary_image_path',
            'about_home_secondary_image_path',
            'about_page_image_path',
        ];
    }
}
