<?php

use App\Support\DeliveryCities;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('site_settings')->select(['id', 'delivery_fee', 'delivery_cities'])->orderBy('id')->chunkById(100, function ($settings): void {
            foreach ($settings as $setting) {
                $fee = (float) $setting->delivery_fee;
                $cities = json_decode($setting->delivery_cities ?? 'null', true);
                $cities = is_array($cities) ? $cities : DeliveryCities::defaults($fee);

                foreach ($cities as &$city) {
                    if (is_array($city) && ! array_key_exists('delivery_fee', $city)) {
                        $city['delivery_fee'] = $fee;
                    }
                }
                unset($city);

                DB::table('site_settings')->where('id', $setting->id)->update([
                    'delivery_cities' => json_encode($cities, JSON_UNESCAPED_UNICODE),
                ]);
            }
        });
    }

    public function down(): void
    {
        // Keep configured city prices if the application is rolled back.
    }
};
