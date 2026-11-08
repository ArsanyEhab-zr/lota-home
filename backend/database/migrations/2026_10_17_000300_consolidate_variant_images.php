<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('product_variants')
            ->whereNotNull('image_path')
            ->orderBy('id')
            ->chunkById(100, function ($variants): void {
                foreach ($variants as $variant) {
                    $paths = json_decode($variant->image_paths ?? '[]', true) ?: [];
                    $paths = array_values(array_unique(array_filter([
                        $variant->image_path,
                        ...$paths,
                    ])));

                    DB::table('product_variants')->where('id', $variant->id)->update([
                        'image_path' => null,
                        'image_paths' => json_encode($paths),
                    ]);
                }
            });
    }

    public function down(): void
    {
        DB::table('product_variants')
            ->whereNull('image_path')
            ->whereNotNull('image_paths')
            ->orderBy('id')
            ->chunkById(100, function ($variants): void {
                foreach ($variants as $variant) {
                    $paths = json_decode($variant->image_paths, true) ?: [];
                    if ($paths === []) {
                        continue;
                    }

                    DB::table('product_variants')->where('id', $variant->id)->update([
                        'image_path' => array_shift($paths),
                        'image_paths' => json_encode($paths),
                    ]);
                }
            });
    }
};
