<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $timestamp = now();

        DB::table('page_seos')->upsert(
            [
                [
                    'page_key' => 'privacy-policy',
                    'title_ar' => 'سياسة الخصوصية | لؤطة هوم',
                    'title_en' => 'Privacy Policy | Lota Home',
                    'description_ar' => 'تعرّف على سياسة خصوصية لؤطة هوم وكيف نحمي بياناتك الشخصية عند التسوق.',
                    'description_en' => 'Learn how Lota Home collects, uses, and protects your personal information when you shop with us.',
                    'canonical_url' => null,
                    'is_indexable' => true,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ],
                [
                    'page_key' => 'delivery-shipping-policy',
                    'title_ar' => 'سياسة الشحن والتوصيل | لؤطة هوم',
                    'title_en' => 'Delivery & Shipping Policy | Lota Home',
                    'description_ar' => 'اطّلع على سياسة الشحن والتوصيل في لؤطة هوم، بما في ذلك المواعيد والرسوم وخيارات التوصيل داخل مصر.',
                    'description_en' => 'Review Lota Home delivery and shipping details, including delivery times, fees, and options across Egypt.',
                    'canonical_url' => null,
                    'is_indexable' => true,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ],
            ],
            ['page_key'],
            ['title_ar', 'title_en', 'description_ar', 'description_en', 'canonical_url', 'is_indexable', 'updated_at'],
        );
    }

    public function down(): void
    {
        DB::table('page_seos')
            ->whereIn('page_key', ['privacy-policy', 'delivery-shipping-policy'])
            ->delete();
    }
};
