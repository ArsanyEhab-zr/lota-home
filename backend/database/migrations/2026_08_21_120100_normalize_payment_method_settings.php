<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /** @var array<string, array<string, string>> */
    private const DEFAULTS = [
        'card' => [
            'name_ar' => 'بطاقة بنكية',
            'name_en' => 'Debit / Credit Card',
            'description_ar' => 'دفع آمن وفوري عبر بطاقات فيزا وماستركارد وميزة.',
            'description_en' => 'Secure instant checkout via Visa, Mastercard, and Meeza.',
        ],
        'cod' => [
            'name_ar' => 'الدفع عند الاستلام',
            'name_en' => 'Cash on Delivery',
            'description_ar' => 'ادفع نقدًا عند استلام طلبك ومعاينته.',
            'description_en' => 'Pay in cash when your order is delivered.',
        ],
        'wallet' => [
            'name_ar' => 'المحافظ الإلكترونية',
            'name_en' => 'Mobile Wallet',
            'description_ar' => 'تحويل فوري عبر إنستاباي أو فودافون كاش.',
            'description_en' => 'Instant transfer through InstaPay or Vodafone Cash.',
        ],
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('site_settings')->orderBy('id')->each(function (object $settings): void {
            $methods = json_decode((string) $settings->payment_methods, true);

            if (! is_array($methods)) {
                return;
            }

            $normalized = [];

            foreach ($methods as $method) {
                $id = is_array($method) ? ($method['id'] ?? null) : $method;

                if (! is_string($id) || ! isset(self::DEFAULTS[$id])) {
                    continue;
                }

                $values = is_array($method) ? $method : [];
                $normalized[] = [
                    'id' => $id,
                    'enabled' => (bool) ($values['enabled'] ?? true),
                    'name_ar' => (string) ($values['name_ar'] ?? self::DEFAULTS[$id]['name_ar']),
                    'name_en' => (string) ($values['name_en'] ?? self::DEFAULTS[$id]['name_en']),
                    'description_ar' => (string) ($values['description_ar'] ?? self::DEFAULTS[$id]['description_ar']),
                    'description_en' => (string) ($values['description_en'] ?? self::DEFAULTS[$id]['description_en']),
                ];
            }

            DB::table('site_settings')
                ->where('id', $settings->id)
                ->update(['payment_methods' => json_encode($normalized, JSON_UNESCAPED_UNICODE)]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // The column remains JSON; preserving the richer payment settings is intentional.
    }
};
