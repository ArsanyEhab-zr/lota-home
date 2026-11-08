<?php

namespace App\Models;

use App\Concerns\ConvertsUploadsToWebp;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    use ConvertsUploadsToWebp;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'image_paths' => 'array'];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return array<int, string> */
    public function imagePaths(): array
    {
        $paths = array_values(array_filter($this->image_paths ?? [], fn ($path): bool => is_string($path) && $path !== ''));

        return $paths !== [] ? $paths : ($this->image_path ? [$this->image_path] : []);
    }

    protected function webpFields(): array
    {
        return ['image_path'];
    }

    protected function webpArrayFields(): array
    {
        return ['image_paths'];
    }
}
