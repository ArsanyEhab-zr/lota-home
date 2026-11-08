<?php

namespace App\Models;

use App\Concerns\ConvertsUploadsToWebp;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Collection extends Model
{
    use ConvertsUploadsToWebp;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    protected function webpFields(): array
    {
        return ['cover_image_path'];
    }
}
