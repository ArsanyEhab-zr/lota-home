<?php

namespace App\Support;

class AdminText
{
    public static function get(string $arabic, string $english): string
    {
        return app()->getLocale() === 'ar' ? $arabic : $english;
    }
}
