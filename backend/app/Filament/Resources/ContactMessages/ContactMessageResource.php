<?php

namespace App\Filament\Resources\ContactMessages;

use App\Filament\Resources\ContactMessages\Pages\ManageContactMessages;
use App\Models\ContactMessage;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ContactMessageResource extends Resource
{
    protected static ?string $model = ContactMessage::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedEnvelope;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('رسائل التواصل', 'Contact messages');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الطلبات والعملاء', 'Orders & customers');
    }

    public static function getNavigationBadge(): ?string
    {
        $count = ContactMessage::query()->whereNull('read_at')->count();

        return $count ? (string) $count : null;
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('رسالة', 'Message');
    }

    public static function getPluralModelLabel(): string
    {
        return AdminText::get('رسائل التواصل', 'Contact messages');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->label(AdminText::get('الاسم', 'Name'))->disabled(),
            TextInput::make('email')->label(AdminText::get('البريد', 'Email'))->disabled(),
            TextInput::make('phone')->label(AdminText::get('الهاتف', 'Phone'))->disabled(),
            Textarea::make('message')->label(AdminText::get('الرسالة', 'Message'))->disabled()->rows(8),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('name')->label(AdminText::get('الاسم', 'Name'))->searchable()->sortable(),
                TextColumn::make('email')->label(AdminText::get('البريد', 'Email'))->searchable(),
                TextColumn::make('phone')->label(AdminText::get('الهاتف', 'Phone'))->searchable(),
                TextColumn::make('message')->label(AdminText::get('الرسالة', 'Message'))->limit(55)->wrap(),
                IconColumn::make('read_at')->label(AdminText::get('مقروءة', 'Read'))->boolean()->state(fn (ContactMessage $record): bool => $record->read_at !== null),
                TextColumn::make('created_at')->label(AdminText::get('التاريخ', 'Received'))->since()->sortable(),
            ])
            ->recordActions([
                Action::make('markRead')
                    ->label(AdminText::get('تعليم كمقروءة', 'Mark as read'))
                    ->icon(Heroicon::OutlinedCheck)
                    ->visible(fn (ContactMessage $record): bool => $record->read_at === null)
                    ->action(fn (ContactMessage $record) => $record->update(['read_at' => now()])),
                ViewAction::make()->label(AdminText::get('عرض', 'View')),
                DeleteAction::make(),
            ]);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return ['index' => ManageContactMessages::route('/')];
    }
}
