<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class Order extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'customer_snapshot' => 'array',
            'delivery_address_snapshot' => 'array',
            'currency' => 'string',
            'subtotal' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'delivery_fee' => 'decimal:2',
            'total' => 'decimal:2',
            'payment_response' => 'array',
            'stock_restored_at' => 'datetime',
            'stock_deducted_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function timeline(): HasMany
    {
        return $this->hasMany(OrderTimeline::class)->orderBy('occurred_at');
    }

    public function save(array $options = []): bool
    {
        if ($this->exists && ($this->isDirty('status') || $this->isDirty('payment_status'))) {
            return DB::transaction(fn (): bool => parent::save($options));
        }

        return parent::save($options);
    }

    public function deductStockIfNeeded(): void
    {
        DB::transaction(function (): void {
            $currentOrder = self::query()->whereKey($this->id)->lockForUpdate()->first();
            if (! $currentOrder || $currentOrder->stock_deducted_at !== null || $currentOrder->status === 'Cancelled') {
                return;
            }

            $quantities = $currentOrder->items->groupBy('product_variant_id')
                ->map(fn ($items): int => $items->sum('quantity'));
            foreach ($quantities->sortKeys() as $variantId => $quantity) {
                $variant = ProductVariant::query()->whereKey($variantId)->lockForUpdate()->first();
                if (! $variant || $variant->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => 'The requested quantity is no longer available.',
                    ]);
                }
                $variant->decrement('stock', $quantity);
            }

            DB::table('orders')->where('id', $this->id)->update(['stock_deducted_at' => now()]);
            $this->stock_deducted_at = now();
        });
    }

    protected static function booted(): void
    {
        static::updated(function (self $order): void {
            if ($order->wasChanged('payment_status') && $order->payment_status === 'Paid') {
                $order->deductStockIfNeeded();
            }

            if (! $order->wasChanged('status')) {
                return;
            }

            $notes = [
                'Pending' => ['Order is pending review.', 'الطلب قيد المراجعة.'],
                'Confirmed' => ['Order has been confirmed.', 'تم تأكيد الطلب.'],
                'Preparing' => ['Order is being prepared.', 'جارٍ تجهيز الطلب بعناية.'],
                'Shipped' => ['Order has been handed to the courier.', 'تم تسليم الطلب لشركة الشحن.'],
                'Out for Delivery' => ['Order is out for delivery.', 'الطلب في الطريق إليك.'],
                'Delivered' => ['Order has been delivered.', 'تم تسليم الطلب بنجاح.'],
                'Cancelled' => ['Order has been cancelled.', 'تم إلغاء الطلب.'],
            ];

            $order->timeline()->create([
                'status' => $order->status,
                'occurred_at' => now(),
                'note_en' => $notes[$order->status][0] ?? null,
                'note_ar' => $notes[$order->status][1] ?? null,
            ]);

            $currentOrder = self::query()->whereKey($order->id)->lockForUpdate()->first();
            if (! $currentOrder) {
                return;
            }

            if ($currentOrder->status === 'Cancelled' && $currentOrder->stock_deducted_at !== null && $currentOrder->stock_restored_at === null) {
                foreach ($currentOrder->items as $item) {
                    if ($item->product_variant_id !== null) {
                        ProductVariant::query()
                            ->whereKey($item->product_variant_id)
                            ->increment('stock', $item->quantity);
                    }
                }

                DB::table('orders')->where('id', $order->id)->update(['stock_restored_at' => now()]);
            } elseif ($currentOrder->status !== 'Cancelled' && $currentOrder->stock_restored_at !== null) {
                $quantities = $currentOrder->items
                    ->groupBy('product_variant_id')
                    ->map(fn ($items): int => $items->sum('quantity'));

                if ($quantities->has('')) {
                    throw ValidationException::withMessages([
                        'status' => 'Cannot reactivate this order because a product variant is unavailable.',
                    ]);
                }

                foreach ($quantities->sortKeys() as $variantId => $quantity) {
                    $variant = ProductVariant::query()->whereKey($variantId)->lockForUpdate()->first();
                    if (! $variant || $variant->stock < $quantity) {
                        throw ValidationException::withMessages([
                            'status' => 'Cannot reactivate this order because a product variant has insufficient stock.',
                        ]);
                    }

                    $variant->decrement('stock', $quantity);
                }

                DB::table('orders')->where('id', $order->id)->update([
                    'stock_restored_at' => null,
                    'stock_deducted_at' => now(),
                ]);
            }
        });
    }
}
