<?php

use App\Support\DeliveryCities;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table): void {
            $table->json('delivery_cities')->nullable();
        });

        DB::table('site_settings')
            ->whereNull('delivery_cities')
            ->update([
                'delivery_cities' => json_encode(DeliveryCities::defaults(), JSON_UNESCAPED_UNICODE),
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table): void {
            $table->dropColumn('delivery_cities');
        });
    }
};
