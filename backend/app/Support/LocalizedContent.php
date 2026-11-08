<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class LocalizedContent
{
    public const LOCALES = ['ar', 'en'];

    public static function normalize(?string $locale, string $fallback = 'ar'): string
    {
        $locale = strtolower((string) $locale);

        return in_array($locale, self::LOCALES, true) ? $locale : $fallback;
    }

    /** @return array{value: mixed, locale: string} */
    public static function resolve(Model|array $record, string $field, string $preferredLocale): array
    {
        $preferredLocale = self::normalize($preferredLocale);
        $fallbackLocale = $preferredLocale === 'ar' ? 'en' : 'ar';

        foreach ([$preferredLocale, $fallbackLocale] as $locale) {
            if (! self::isEnabled($record, $locale)) {
                continue;
            }

            $value = self::value($record, $field.'_'.$locale);

            if (filled($value)) {
                return ['value' => $value, 'locale' => $locale];
            }
        }

        return ['value' => null, 'locale' => $preferredLocale];
    }

    public static function value(Model|array $record, string $field): mixed
    {
        return $record instanceof Model ? $record->getAttribute($field) : ($record[$field] ?? null);
    }

    private static function isEnabled(Model|array $record, string $locale): bool
    {
        $flag = self::value($record, $locale.'_enabled');

        return $flag === null || (bool) $flag;
    }

    public static function direction(string $locale): string
    {
        return $locale === 'ar' ? 'rtl' : 'ltr';
    }

    public static function englishSlug(?string $value, string $fallbackPrefix, ?int $id = null): string
    {
        $slug = Str::slug((string) $value);

        return $slug !== '' ? $slug : $fallbackPrefix.($id ? '-'.$id : '-'.Str::lower(Str::random(8)));
    }
}
