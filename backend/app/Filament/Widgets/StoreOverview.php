<?php

namespace App\Filament\Widgets;

use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Support\AdminText;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StoreOverview extends StatsOverviewWidget
{
    protected function getStats(): array
    {
        $paidTotals = Order::query()
            ->where('payment_status', 'Paid')
            ->selectRaw('currency, SUM(total) as paid_total')
            ->groupBy('currency')
            ->orderBy('currency')
            ->get()
            ->map(fn (Order $order): string => number_format((float) $order->paid_total, 2).' '.($order->currency ?: 'EGP'))
            ->implode(' · ');

        if ($paidTotals === '') {
            $paidTotals = '0.00 '.(SiteSetting::query()->value('currency') ?: 'EGP');
        }

        return [
            Stat::make(AdminText::get('إجمالي الطلبات', 'Total orders'), Order::query()->count())
                ->description(AdminText::get('كل طلبات المتجر', 'All store orders'))
                ->icon('heroicon-o-shopping-bag'),
            Stat::make(AdminText::get('إجمالي المدفوع', 'Total paid'), $paidTotals)
                ->description(AdminText::get('الطلبات المدفوعة فقط', 'Paid orders only'))
                ->color('success')
                ->icon('heroicon-o-banknotes'),
            Stat::make(AdminText::get('طلبات تحتاج متابعة', 'Orders needing attention'), Order::query()->whereIn('status', ['Pending', 'Confirmed', 'Preparing'])->count())
                ->description(AdminText::get('قيد المراجعة أو التجهيز', 'Pending or in preparation'))
                ->color('warning')
                ->icon('heroicon-o-clock'),
            Stat::make(AdminText::get('المنتجات المنشورة', 'Published products'), Product::query()->where('is_active', true)->count())
                ->description(AdminText::get('المنتجات المتاحة للعرض', 'Products available on the storefront'))
                ->color('success')
                ->icon('heroicon-o-cube'),
            Stat::make(AdminText::get('رسائل غير مقروءة', 'Unread messages'), ContactMessage::query()->whereNull('read_at')->count())
                ->description(AdminText::get('من نموذج التواصل', 'From the contact form'))
                ->color('info')
                ->icon('heroicon-o-envelope'),
        ];
    }
}
