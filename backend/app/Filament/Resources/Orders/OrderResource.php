<?php

namespace App\Filament\Resources\Orders;

use App\Filament\Resources\Orders\Pages\ManageOrders;
use App\Models\Order;
use App\Models\OrderItem;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\RepeatableEntry\TableColumn;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class OrderResource extends Resource
{
    protected static ?string $model = Order::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingBag;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('الطلبات', 'Orders');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الطلبات والعملاء', 'Orders & customers');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('طلب', 'Order');
    }

    public static function getPluralModelLabel(): string
    {
        return AdminText::get('الطلبات', 'Orders');
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->with(['customer.addresses', 'items.variant']);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make(AdminText::get('حالة الطلب', 'Order status'))
                ->columns(3)
                ->schema([
                    TextEntry::make('order_number')
                        ->label(AdminText::get('رقم الطلب', 'Order number'))
                        ->state(fn (?Order $record): ?string => $record?->order_number)
                        ->copyable(),
                    Select::make('status')
                        ->label(AdminText::get('حالة الطلب', 'Order status'))
                        ->options(self::statuses())
                        ->required(),
                    Select::make('payment_status')
                        ->label(AdminText::get('حالة الدفع', 'Payment status'))
                        ->options(self::paymentStatuses())
                        ->required(),
                    TextEntry::make('payment_method_display')
                        ->label(AdminText::get('طريقة الدفع', 'Payment method'))
                        ->state(fn (?Order $record): ?string => $record === null ? null : self::paymentMethodLabel($record->payment_method)),
                    TextEntry::make('placed_at')
                        ->label(AdminText::get('وقت إنشاء الطلب', 'Order placed at'))
                        ->state(fn (?Order $record) => $record?->created_at)
                        ->dateTime('d M Y, h:i A', 'Africa/Cairo')
                        ->placeholder('—'),
                ]),

            Section::make(AdminText::get('بيانات العميل', 'Customer details'))
                ->description(AdminText::get('تُعرض من بيانات الطلب المحفوظة، مع الرجوع لملف العميل للطلبات القديمة.', 'Shown from the saved order snapshot, with a customer-profile fallback for legacy orders.'))
                ->columns(3)
                ->schema([
                    TextEntry::make('customer_name_display')
                        ->label(AdminText::get('الاسم', 'Name'))
                        ->state(fn (?Order $record): ?string => self::customerData($record)['name'])
                        ->placeholder('—'),
                    TextEntry::make('customer_phone_display')
                        ->label(AdminText::get('الهاتف', 'Phone'))
                        ->state(fn (?Order $record): ?string => self::customerData($record)['phone'])
                        ->copyable()
                        ->placeholder('—'),
                    TextEntry::make('customer_email_display')
                        ->label(AdminText::get('البريد الإلكتروني', 'Email'))
                        ->state(fn (?Order $record): ?string => self::customerData($record)['email'])
                        ->copyable()
                        ->placeholder('—'),
                ]),

            Section::make(AdminText::get('عنوان التوصيل', 'Delivery address'))
                ->columns(2)
                ->schema([
                    TextEntry::make('delivery_recipient_display')
                        ->label(AdminText::get('المستلم', 'Recipient'))
                        ->state(fn (?Order $record): ?string => self::deliveryAddressData($record)['fullName'])
                        ->placeholder('—'),
                    TextEntry::make('delivery_phone_display')
                        ->label(AdminText::get('هاتف المستلم', 'Recipient phone'))
                        ->state(fn (?Order $record): ?string => self::deliveryAddressData($record)['phone'])
                        ->copyable()
                        ->placeholder('—'),
                    TextEntry::make('delivery_address_display')
                        ->label(AdminText::get('العنوان', 'Address'))
                        ->state(fn (?Order $record): ?string => self::deliveryAddressLabel($record))
                        ->wrap()
                        ->columnSpanFull()
                        ->placeholder('—'),
                ]),

            Section::make(AdminText::get('المنتجات المطلوبة', 'Ordered items'))
                ->schema([
                    RepeatableEntry::make('ordered_items_display')
                        ->label(AdminText::get('المنتجات المطلوبة', 'Ordered items'))
                        ->state(fn (?Order $record): array => self::orderItemsData($record))
                        ->table([
                            TableColumn::make(AdminText::get('المنتج', 'Product'))->width('28%'),
                            TableColumn::make(AdminText::get('اللون', 'Color'))->width('17%'),
                            TableColumn::make(AdminText::get('الكمية', 'Qty'))->width('8%'),
                            TableColumn::make(AdminText::get('السعر', 'Price'))->width('18%'),
                            TableColumn::make(AdminText::get('الخصم', 'Discount'))->width('14%'),
                            TableColumn::make(AdminText::get('الإجمالي', 'Line total'))->width('15%'),
                        ])
                        ->schema([
                            TextEntry::make('product')->weight('medium')->wrap(),
                            TextEntry::make('variant')->wrap()->placeholder('—'),
                            TextEntry::make('quantity')->alignEnd(),
                            TextEntry::make('price')->wrap(),
                            TextEntry::make('discount')->wrap(),
                            TextEntry::make('line_total')->weight('medium')->wrap(),
                        ])
                        ->contained(false)
                        ->columnSpanFull(),
                ]),

            Section::make(AdminText::get('ملخص السعر والخصم', 'Price & discount summary'))
                ->columns(4)
                ->schema([
                    TextEntry::make('subtotal_display')
                        ->label(AdminText::get('الإجمالي الفرعي', 'Subtotal'))
                        ->state(fn (?Order $record): ?string => self::money($record, $record?->subtotal)),
                    TextEntry::make('delivery_fee_display')
                        ->label(AdminText::get('رسوم التوصيل', 'Delivery fee'))
                        ->state(fn (?Order $record): ?string => self::money($record, $record?->delivery_fee)),
                    TextEntry::make('discount_status_display')
                        ->label(AdminText::get('حالة الخصم', 'Discount status'))
                        ->state(fn (?Order $record): string => self::discountState($record))
                        ->formatStateUsing(fn (string $state): string => self::discountStateLabel($state))
                        ->badge()
                        ->color(fn (string $state): string => match ($state) {
                            'applied' => 'success',
                            'none' => 'gray',
                            default => 'warning',
                        }),
                    TextEntry::make('discount_total_display')
                        ->label(AdminText::get('قيمة الخصم', 'Discount amount'))
                        ->state(fn (?Order $record): ?string => $record?->discount_total === null ? null : self::money($record, $record->discount_total))
                        ->placeholder(AdminText::get('غير مسجل للطلبات القديمة', 'Not recorded for legacy orders')),
                    TextEntry::make('total_display')
                        ->label(AdminText::get('إجمالي الطلب', 'Order total'))
                        ->state(fn (?Order $record): ?string => self::money($record, $record?->total))
                        ->weight('bold'),
                ]),

            Section::make(AdminText::get('ملاحظات الطلب', 'Order notes'))
                ->schema([
                    Textarea::make('order_notes')
                        ->label(AdminText::get('ملاحظات العميل', 'Customer notes'))
                        ->rows(4),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('order_number')->label(AdminText::get('رقم الطلب', 'Order #'))->searchable()->sortable()->copyable(),
                TextColumn::make('customer_name')
                    ->label(AdminText::get('العميل', 'Customer'))
                    ->state(fn (Order $record): string => self::customerData($record)['name'] ?? '—')
                    ->searchable(query: function (Builder $query, string $search): Builder {
                        return $query->where(function (Builder $query) use ($search): void {
                            $query
                                ->where('customer_snapshot->fullName', 'like', "%{$search}%")
                                ->orWhere('customer_snapshot->full_name', 'like', "%{$search}%")
                                ->orWhereHas('customer', fn (Builder $customerQuery) => $customerQuery->where('full_name', 'like', "%{$search}%"));
                        });
                    }),
                TextColumn::make('total')->label(AdminText::get('الإجمالي', 'Total'))->money(fn (Order $record): string => self::currency($record))->sortable(),
                TextColumn::make('payment_method')->label(AdminText::get('الدفع', 'Payment'))->formatStateUsing(fn (string $state): string => self::paymentMethodLabel($state))->badge(),
                TextColumn::make('payment_status')->label(AdminText::get('حالة الدفع', 'Payment status'))->badge(),
                TextColumn::make('status')->label(AdminText::get('الحالة', 'Status'))->badge()->color(fn (string $state): string => match ($state) {
                    'Delivered' => 'success', 'Cancelled' => 'danger', 'Shipped', 'Out for Delivery' => 'info', 'Preparing' => 'warning', default => 'gray',
                }),
                TextColumn::make('created_at')->label(AdminText::get('التاريخ', 'Date'))->since()->sortable(),
            ])
            ->filters([
                SelectFilter::make('status')->label(AdminText::get('الحالة', 'Status'))->options(self::statuses()),
                SelectFilter::make('payment_status')->label(AdminText::get('حالة الدفع', 'Payment status'))->options(self::paymentStatuses()),
            ])
            ->recordActions([EditAction::make()->label(AdminText::get('فتح الطلب', 'Open order'))]);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return ['index' => ManageOrders::route('/')];
    }

    /** @return array<string, string> */
    private static function paymentStatuses(): array
    {
        return [
            'Paid' => AdminText::get('مدفوع', 'Paid'),
            'Pending' => AdminText::get('قيد الانتظار', 'Pending'),
            'Failed' => AdminText::get('فشل', 'Failed'),
            'Refunded' => AdminText::get('مسترد', 'Refunded'),
        ];
    }

    /** @return array<string, string> */
    private static function statuses(): array
    {
        return [
            'Pending' => AdminText::get('قيد المراجعة', 'Pending'),
            'Confirmed' => AdminText::get('تم التأكيد', 'Confirmed'),
            'Preparing' => AdminText::get('جارٍ التجهيز', 'Preparing'),
            'Shipped' => AdminText::get('تم الشحن', 'Shipped'),
            'Out for Delivery' => AdminText::get('في الطريق للتسليم', 'Out for delivery'),
            'Delivered' => AdminText::get('تم التسليم', 'Delivered'),
            'Cancelled' => AdminText::get('ملغي', 'Cancelled'),
        ];
    }

    /** @return array{name: ?string, phone: ?string, email: ?string} */
    private static function customerData(?Order $order): array
    {
        $snapshot = self::asArray($order?->customer_snapshot);
        $customer = $order?->customer;

        return [
            'name' => self::firstValue($snapshot, ['fullName', 'full_name', 'name'], $customer?->full_name),
            'phone' => self::firstValue($snapshot, ['phone', 'mobile', 'mobilePhone'], $customer?->phone),
            'email' => self::firstValue($snapshot, ['email', 'emailAddress'], $customer?->email),
        ];
    }

    /** @return array{label: ?string, fullName: ?string, phone: ?string, country: ?string, city: ?string, area: ?string, street: ?string, building: ?string, floorApartment: ?string, details: ?string} */
    private static function deliveryAddressData(?Order $order): array
    {
        $snapshot = self::asArray($order?->delivery_address_snapshot);
        $customer = $order?->customer;
        $address = $customer?->addresses->firstWhere('is_default', true)
            ?? $customer?->addresses->sortByDesc('id')->first();

        return [
            'label' => self::firstValue($snapshot, ['label'], $address?->label),
            'fullName' => self::firstValue($snapshot, ['fullName', 'full_name'], $address?->full_name ?? $customer?->full_name),
            'phone' => self::firstValue($snapshot, ['phone'], $address?->phone ?? $customer?->phone),
            'country' => self::firstValue($snapshot, ['country'], $address?->country),
            'city' => self::firstValue($snapshot, ['city', 'governorate'], $address?->city),
            'area' => self::firstValue($snapshot, ['area', 'district'], $address?->area),
            'street' => self::firstValue($snapshot, ['street', 'address'], $address?->street),
            'building' => self::firstValue($snapshot, ['building'], $address?->building),
            'floorApartment' => self::firstValue($snapshot, ['floorApartment', 'floor_apartment'], $address?->floor_apartment),
            'details' => self::firstValue($snapshot, ['details', 'notes'], $address?->details),
        ];
    }

    private static function deliveryAddressLabel(?Order $order): ?string
    {
        $address = self::deliveryAddressData($order);
        $separator = app()->getLocale() === 'ar' ? '، ' : ', ';
        $parts = array_filter([
            $address['label'],
            $address['street'],
            filled($address['building']) ? AdminText::get('مبنى ', 'Building ').$address['building'] : null,
            filled($address['floorApartment']) ? AdminText::get('طابق/شقة ', 'Floor/Apt ').$address['floorApartment'] : null,
            $address['area'],
            $address['city'],
            $address['country'],
            filled($address['details']) ? AdminText::get('ملاحظات: ', 'Notes: ').$address['details'] : null,
        ]);

        return $parts === [] ? null : implode($separator, $parts);
    }

    /** @return array<int, array{product: string, variant: ?string, quantity: int, price: string, discount: string, line_total: string}> */
    private static function orderItemsData(?Order $order): array
    {
        if ($order === null) {
            return [];
        }

        return $order->items
            ->map(function (OrderItem $item) use ($order): array {
                $originalPrice = $item->original_unit_price === null ? null : (float) $item->original_unit_price;
                $unitPrice = (float) $item->unit_price;
                $price = $originalPrice === null
                    ? self::money($order, $unitPrice)
                    : self::money($order, $originalPrice).' → '.self::money($order, $unitPrice);

                return [
                    'product' => self::itemTitle($item),
                    'variant' => self::itemVariant($item),
                    'quantity' => (int) $item->quantity,
                    'price' => $price,
                    'discount' => self::itemDiscount($order, $item),
                    'line_total' => self::money($order, $item->total_price),
                ];
            })
            ->all();
    }

    private static function itemTitle(OrderItem $item): string
    {
        if (app()->getLocale() === 'ar' && filled($item->product_title_ar)) {
            return $item->product_title_ar;
        }

        return $item->product_title ?: ($item->product_title_ar ?: '—');
    }

    private static function itemVariant(OrderItem $item): ?string
    {
        $variant = $item->variant;
        $candidates = app()->getLocale() === 'ar'
            ? [$item->color_name_ar, $item->color_name, $variant?->color_ar, $variant?->color_en, $item->variant_name_ar, $item->variant_name]
            : [$item->color_name, $item->color_name_ar, $variant?->color_en, $variant?->color_ar, $item->variant_name, $item->variant_name_ar];

        foreach ($candidates as $name) {
            if (filled($name)) {
                return $name;
            }
        }

        return null;
    }

    private static function itemDiscount(Order $order, OrderItem $item): string
    {
        if ($item->discount_amount === null) {
            return AdminText::get('غير مسجل', 'Not recorded');
        }

        if ((float) $item->discount_amount <= 0) {
            return AdminText::get('لا يوجد', 'None');
        }

        return self::money($order, $item->discount_amount);
    }

    private static function discountState(?Order $order): string
    {
        if ($order?->discount_total === null) {
            return 'unrecorded';
        }

        return (float) $order->discount_total > 0 ? 'applied' : 'none';
    }

    private static function discountStateLabel(string $state): string
    {
        return match ($state) {
            'applied' => AdminText::get('تم تطبيق خصم', 'Discount applied'),
            'none' => AdminText::get('لا يوجد خصم', 'No discount'),
            default => AdminText::get('غير مسجل للطلب القديم', 'Not recorded for legacy order'),
        };
    }

    private static function paymentMethodLabel(?string $method): string
    {
        return match ($method) {
            'cod' => AdminText::get('الدفع عند الاستلام', 'Cash on delivery'),
            'card' => AdminText::get('بطاقة بنكية', 'Card'),
            'wallet' => AdminText::get('محفظة إلكترونية', 'Mobile wallet'),
            default => $method ?: '—',
        };
    }

    private static function money(?Order $order, mixed $amount): ?string
    {
        if ($amount === null) {
            return null;
        }

        return number_format((float) $amount, 2).' '.self::currency($order);
    }

    private static function currency(?Order $order): string
    {
        return filled($order?->currency) ? $order->currency : 'EGP';
    }

    /** @param mixed $value @return array<string, mixed> */
    private static function asArray(mixed $value): array
    {
        return is_array($value) ? $value : [];
    }

    /** @param array<string, mixed> $values @param array<int, string> $keys */
    private static function firstValue(array $values, array $keys, mixed $fallback = null): ?string
    {
        foreach ($keys as $key) {
            if (filled($values[$key] ?? null)) {
                return trim((string) $values[$key]);
            }
        }

        return filled($fallback) ? trim((string) $fallback) : null;
    }
}
