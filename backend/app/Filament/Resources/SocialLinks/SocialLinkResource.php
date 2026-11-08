<?php

namespace App\Filament\Resources\SocialLinks;

use App\Filament\Resources\SocialLinks\Pages\ManageSocialLinks;
use App\Models\SocialLink;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class SocialLinkResource extends Resource
{
    protected static ?string $model = SocialLink::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShare;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('روابط التواصل', 'Social links');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الموقع والمحتوى', 'Website & content');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('رابط تواصل', 'Social link');
    }

    public static function getPluralModelLabel(): string
    {
        return AdminText::get('روابط التواصل', 'Social links');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Grid::make(2)->schema([
                Select::make('platform')->label(AdminText::get('المنصة', 'Platform'))->options([
                    'facebook' => 'Facebook',
                    'instagram' => 'Instagram',
                    'tiktok' => 'TikTok',
                    'x' => 'X / Twitter',
                    'youtube' => 'YouTube',
                    'linkedin' => 'LinkedIn',
                    'whatsapp' => 'WhatsApp',
                    'custom' => AdminText::get('أخرى', 'Other'),
                ])->required(),
                TextInput::make('url')->label(AdminText::get('الرابط', 'URL'))->url()->nullable(),
                Toggle::make('is_active')->label(AdminText::get('إظهار الرابط', 'Show this link'))->default(true),
                TextInput::make('sort_order')->label(AdminText::get('ترتيب الظهور', 'Display order'))->numeric()->default(0),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->columns([
                TextColumn::make('platform')->label(AdminText::get('المنصة', 'Platform'))->badge()->searchable(),
                TextColumn::make('url')->label(AdminText::get('الرابط', 'URL'))->limit(45)->copyable(),
                IconColumn::make('is_active')->label(AdminText::get('ظاهر', 'Visible'))->boolean(),
                TextColumn::make('sort_order')->label(AdminText::get('الترتيب', 'Order'))->sortable(),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageSocialLinks::route('/')];
    }
}
