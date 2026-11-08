<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_at_price' => 'decimal:2',
            'is_featured' => 'boolean',
            'is_new' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('sort_order')->orderBy('id');
    }

    public function coverImagePath(): ?string
    {
        $productImage = $this->images->first()?->image_path;
        $variantImage = $this->variants->first()?->imagePaths()[0] ?? null;

        return $productImage ?: $variantImage;
    }

    public function availableStock(): int
    {
        $variant = $this->relationLoaded('variants')
            ? $this->variants->first()
            : $this->variants()->first();

        return $variant?->is_active ? (int) $variant->stock : 0;
    }

    protected static function booted(): void
    {
        static::deleting(function (self $product): void {
            $product->images()->get()->each->delete();
            $product->variants()->get()->each->delete();
        });
    }
}
