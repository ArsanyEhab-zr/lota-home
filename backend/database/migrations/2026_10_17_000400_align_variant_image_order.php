<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $this->reverseSavedImageOrder();
    }

    public function down(): void
    {
        $this->reverseSavedImageOrder();
    }

    private function reverseSavedImageOrder(): void
    {
        DB::table('product_variants')
            ->whereNotNull('image_paths')
            ->orderBy('id')
            ->chunkById(100, function ($variants): void {
                foreach ($variants as $variant) {
                    $paths = json_decode($variant->image_paths, true);
                    if (! is_array($paths) || count($paths) < 2) {
                        continue;
                    }

                    DB::table('product_variants')->where('id', $variant->id)->update([
                        'image_paths' => json_encode(array_values(array_reverse($paths))),
                    ]);
                }
            });
    }
};
