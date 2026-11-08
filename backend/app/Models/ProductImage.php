<?php

namespace App\Models;

use App\Concerns\ConvertsUploadsToWebp;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductImage extends Model
{
    use ConvertsUploadsToWebp;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_featured' => 'boolean'];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    protected function webpFields(): array
    {
        return ['image_path'];
    }
}
