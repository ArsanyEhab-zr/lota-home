<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            // Nullable distinguishes legacy orders (whose discount information
            // was not captured) from new orders with a recorded zero discount.
            $table->decimal('discount_total', 12, 2)->nullable()->after('subtotal');
        });

        Schema::table('order_items', function (Blueprint $table): void {
            // These are checkout-time snapshots. Do not derive an order's
            // discount from the product's current price, which can change.
            $table->decimal('original_unit_price', 12, 2)->nullable()->after('unit_price');
            $table->decimal('discount_amount', 12, 2)->nullable()->after('original_unit_price');
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table): void {
            $table->dropColumn(['original_unit_price', 'discount_amount']);
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn('discount_total');
        });
    }
};
