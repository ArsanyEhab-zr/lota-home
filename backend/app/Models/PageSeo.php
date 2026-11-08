<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageSeo extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_indexable' => 'boolean'];
    }
}
