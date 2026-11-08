<?php

namespace App\Support;

final class PaymentMethodSettings
{
    /** @var array<int, string> */
    private const ALLOWED_IDS = ['card', 'cod', 'wallet'];

    /**
     * These are the methods that have a live order-collection flow. Card and
     * wallet records remain configurable for their storefront copy, but are
     * intentionally not eligible to create an order until their integrations
     * are implemented.
     *
     * @var array<int, string>
     */
    private const CHECKOUT_ENABLED_IDS = ['card', 'cod', 'wallet'];

    /**
     * @param  array<int, mixed>|null  $methods
     * @return array<int, array{id: string, enabled: bool, name_ar: string, name_en: string, description_ar: string, description_en: string}>
     */
    public static function normalize(?array $methods): array
    {
        $normalized = [];

        foreach ($methods ?? [] as $method) {
            if (! is_array($method)) {
                continue;
            }

            $id = $method['id'] ?? null;

            if (! is_string($id) || ! in_array($id, self::ALLOWED_IDS, true)) {
                continue;
            }

            $normalized[] = [
                'id' => $id,
                'enabled' => (bool) ($method['enabled'] ?? false),
                'name_ar' => self::string($method['name_ar'] ?? null),
                'name_en' => self::string($method['name_en'] ?? null),
                'description_ar' => self::string($method['description_ar'] ?? null),
                'description_en' => self::string($method['description_en'] ?? null),
            ];
        }

        return $normalized;
    }

    /** @param array<int, mixed>|null $methods
     * @return array<int, string>
     */
    public static function enabledIds(?array $methods): array
    {
        return array_values(array_map(
            static fn (array $method): string => $method['id'],
            array_filter(self::normalize($methods), static fn (array $method): bool => $method['enabled']),
        ));
    }

    /**
     * Whether a configured payment method is available to submit a customer
     * order. This is deliberately stricter than `enabledIds`: the latter
     * reflects dashboard configuration, while this protects checkout.
     *
     * @param  array<int, mixed>|null  $methods
     */
    public static function isAvailableForCheckout(string $id, ?array $methods): bool
    {
        return in_array($id, self::CHECKOUT_ENABLED_IDS, true)
            && in_array($id, self::enabledIds($methods), true);
    }

    /**
     * @param  array<int, mixed>|null  $methods
     * @return array<int, array{id: string, enabled: bool, availableForCheckout: bool, name: string, nameAr: string, nameEn: string, description: string, descriptionAr: string, descriptionEn: string}>
     */
    public static function forApi(?array $methods, string $locale): array
    {
        $fieldLocale = $locale === 'ar' ? 'ar' : 'en';
        $fallbackLocale = $fieldLocale === 'ar' ? 'en' : 'ar';

        return array_map(static function (array $method) use ($fieldLocale, $fallbackLocale): array {
            $name = $method['name_'.$fieldLocale] ?: $method['name_'.$fallbackLocale];
            $description = $method['description_'.$fieldLocale] ?: $method['description_'.$fallbackLocale];

            return [
                'id' => $method['id'],
                'enabled' => $method['enabled'],
                'availableForCheckout' => in_array($method['id'], self::CHECKOUT_ENABLED_IDS, true) && $method['enabled'],
                'name' => $name,
                'nameAr' => $method['name_ar'],
                'nameEn' => $method['name_en'],
                'description' => $description,
                'descriptionAr' => $method['description_ar'],
                'descriptionEn' => $method['description_en'],
            ];
        }, self::normalize($methods));
    }

    private static function string(mixed $value): string
    {
        return is_string($value) ? trim($value) : '';
    }
}
