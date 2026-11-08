<?php

namespace App\Filament\Resources\Customers;

use App\Filament\Resources\Customers\Pages\ManageCustomers;
use App\Models\Customer;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class CustomerResource extends Resource
{
    protected static ?string $model = Customer::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('العملاء', 'Customers');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الطلبات والعملاء', 'Orders & customers');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('عميل', 'Customer');
    }

    public static function getPluralModelLabel(): string
    {
        return AdminText::get('العملاء', 'Customers');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Grid::make(2)->schema([
                TextInput::make('full_name')->label(AdminText::get('الاسم', 'Name'))->required(),
                TextInput::make('phone')->label(AdminText::get('الهاتف', 'Phone'))->required()->tel(),
                TextInput::make('email')->label(AdminText::get('البريد', 'Email'))->email(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('full_name')->label(AdminText::get('الاسم', 'Name'))->searchable()->sortable(),
                TextColumn::make('phone')->label(AdminText::get('الهاتف', 'Phone'))->searchable()->copyable(),
                TextColumn::make('email')->label(AdminText::get('البريد', 'Email'))->searchable(),
                TextColumn::make('orders_count')->label(AdminText::get('الطلبات', 'Orders'))->counts('orders'),
                IconColumn::make('phone_verified_at')->label(AdminText::get('موثق', 'Verified'))->boolean()->state(fn (Customer $record): bool => $record->phone_verified_at !== null),
                TextColumn::make('created_at')->label(AdminText::get('أضيف في', 'Added'))->since()->sortable(),
            ])
            ->recordActions([EditAction::make()]);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return ['index' => ManageCustomers::route('/')];
    }
}
