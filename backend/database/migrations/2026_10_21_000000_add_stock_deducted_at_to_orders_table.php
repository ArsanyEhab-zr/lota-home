<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->timestamp('stock_deducted_at')->nullable()->after('stock_restored_at');
        });

        // Backfill existing orders that already had stock deducted upon creation/payment
        DB::table('orders')
            ->where(function ($query): void {
                $query->where('payment_method', 'cod')
                    ->orWhere('payment_status', 'Paid')
                    ->orWhereNotIn('status', ['Pending', 'Cancelled']);
            })
            ->whereNull('stock_restored_at')
            ->update(['stock_deducted_at' => DB::raw('created_at')]);
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn('stock_deducted_at');
        });
    }
};
