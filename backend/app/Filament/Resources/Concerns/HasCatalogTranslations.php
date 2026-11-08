<?php

namespace App\Filament\Resources\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

trait HasCatalogTranslations
{
    protected static function ui(string $arabic, string $english): string
    {
        return app()->getLocale() === 'ar' ? $arabic : $english;
    }

    protected static function localized(Model $record, string $attribute): string
    {
        $preferredLocale = app()->getLocale() === 'ar' ? 'ar' : 'en';
        $fallbackLocale = $preferredLocale === 'ar' ? 'en' : 'ar';

        return (string) ($record->getAttribute("{$attribute}_{$preferredLocale}")
            ?: $record->getAttribute("{$attribute}_{$fallbackLocale}")
            ?: '—');
    }

    protected static function localizedField(string $attribute): string
    {
        return "{$attribute}_".(app()->getLocale() === 'ar' ? 'ar' : 'en');
    }

    protected static function slugFrom(?string $value, string $fallbackPrefix): string
    {
        $value = trim((string) $value);
        $slug = Str::slug($value);

        if ($slug !== '') {
            return $slug;
        }

        $slug = Str::slug(Str::transliterate($value, '', true));

        if ($slug !== '') {
            return $slug;
        }

        return $fallbackPrefix.'-'.substr(sha1($value), 0, 10);
    }
}
