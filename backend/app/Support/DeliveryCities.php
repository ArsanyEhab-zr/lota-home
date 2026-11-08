<?php

namespace App\Support;

final class DeliveryCities
{
    /**
     * The submitted values intentionally match the original checkout options.
     * Existing addresses and order snapshots keep using these strings.
     *
     * @return array<int, array{value: string, name_ar: string, name_en: string, is_active: bool, delivery_fee: float}>
     */
    public static function defaults(float $deliveryFee = 100.0): array
    {
        return array_map(static fn (array $city): array => [...$city, 'delivery_fee' => $deliveryFee], [
            ['value' => 'Cairo', 'name_ar' => 'القاهرة', 'name_en' => 'Cairo', 'is_active' => true],
            ['value' => 'Giza', 'name_ar' => 'الجيزة', 'name_en' => 'Giza', 'is_active' => true],
            ['value' => 'Alexandria', 'name_ar' => 'الإسكندرية', 'name_en' => 'Alexandria', 'is_active' => true],
            ['value' => 'Mansoura', 'name_ar' => 'المنصورة', 'name_en' => 'Mansoura', 'is_active' => true],
            ['value' => 'Tanta', 'name_ar' => 'طنطا', 'name_en' => 'Tanta', 'is_active' => true],
            ['value' => 'Sharqia', 'name_ar' => 'الشرقية', 'name_en' => 'Sharqia', 'is_active' => true],
            ['value' => 'Other', 'name_ar' => 'محافظة أخرى', 'name_en' => 'Other Governorate', 'is_active' => true],
        ]);
    }

    /**
     * @return array<int, array{value: string, name_ar: string, name_en: string, is_active: bool, delivery_fee: float}>
     */
    public static function configured(mixed $cities, float $fallbackFee = 100.0): array
    {
        // Older settings records predate this field. Keep the existing checkout
        // choices available until an administrator deliberately changes them.
        if ($cities === null || ! is_array($cities)) {
            return self::defaults($fallbackFee);
        }

        $normalized = [];
        $seenValues = [];

        foreach ($cities as $city) {
            if (! is_array($city)) {
                continue;
            }

            $value = trim((string) ($city['value'] ?? ''));
            $nameAr = trim((string) ($city['name_ar'] ?? $city['nameAr'] ?? ''));
            $nameEn = trim((string) ($city['name_en'] ?? $city['nameEn'] ?? ''));

            if ($value === '' || ($nameAr === '' && $nameEn === '')) {
                continue;
            }

            $valueKey = mb_strtolower($value);

            if (isset($seenValues[$valueKey])) {
                continue;
            }

            $seenValues[$valueKey] = true;
            $normalized[] = [
                'value' => $value,
                'name_ar' => $nameAr !== '' ? $nameAr : $nameEn,
                'name_en' => $nameEn !== '' ? $nameEn : $nameAr,
                'is_active' => self::boolean($city['is_active'] ?? $city['isActive'] ?? true),
                'delivery_fee' => is_numeric($city['delivery_fee'] ?? null) && (float) $city['delivery_fee'] >= 0
                    ? (float) $city['delivery_fee']
                    : $fallbackFee,
            ];
        }

        return $normalized;
    }

    /**
     * @return array<int, array{value: string, label: string, nameAr: string, nameEn: string, deliveryFee: float}>
     */
    public static function forApi(mixed $cities, string $locale, float $fallbackFee = 100.0): array
    {
        $locale = $locale === 'en' ? 'en' : 'ar';
        $options = [];

        foreach (self::configured($cities, $fallbackFee) as $city) {
            if (! $city['is_active']) {
                continue;
            }

            $options[] = [
                'value' => $city['value'],
                'label' => $locale === 'ar' ? $city['name_ar'] : $city['name_en'],
                'nameAr' => $city['name_ar'],
                'nameEn' => $city['name_en'],
                'deliveryFee' => $city['delivery_fee'],
            ];
        }

        return $options;
    }

    public static function feeForCity(mixed $cities, string $value, float $fallbackFee = 100.0): ?float
    {
        foreach (self::configured($cities, $fallbackFee) as $city) {
            if ($city['is_active'] && mb_strtolower($city['value']) === mb_strtolower(trim($value))) {
                return $city['delivery_fee'];
            }
        }

        return null;
    }

    private static function boolean(mixed $value): bool
    {
        if (! is_string($value)) {
            return (bool) $value;
        }

        return ! in_array(strtolower($value), ['0', 'false', 'off', 'no', ''], true);
    }
}
