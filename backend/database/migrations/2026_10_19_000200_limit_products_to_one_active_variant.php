<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $productIds = DB::table('product_variants')->distinct()->pluck('product_id');

        foreach ($productIds as $productId) {
            $variantIds = DB::table('product_variants')
                ->where('product_id', $productId)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->pluck('id');

            if ($variantIds->isEmpty()) {
                continue;
            }

            DB::table('product_variants')
                ->where('id', $variantIds->first())
                ->update(['is_active' => true]);

            if ($variantIds->count() > 1) {
                DB::table('product_variants')
                    ->whereIn('id', $variantIds->slice(1)->all())
                    ->update(['is_active' => false]);
            }
        }
    }

    public function down(): void
    {
        // The previous active colors cannot be recovered reliably.
    }
};
