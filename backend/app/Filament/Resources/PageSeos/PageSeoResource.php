<?php

namespace App\Filament\Resources\PageSeos;

use App\Filament\Resources\PageSeos\Pages\ManagePageSeos;
use App\Models\PageSeo;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PageSeoResource extends Resource
{
    protected static ?string $model = PageSeo::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMagnifyingGlass;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('إعدادات SEO', 'SEO settings');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الموقع والمحتوى', 'Website & content');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('إعداد SEO', 'SEO setting');
    }

    public static function getPluralModelLabel(): string
    {
        return AdminText::get('إعدادات SEO', 'SEO settings');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make(AdminText::get('الصفحة', 'Page'))->schema([
                Grid::make(2)->schema([
                    Select::make('page_key')->label(AdminText::get('الصفحة', 'Page'))->options([
                        'home' => AdminText::get('الرئيسية', 'Home'),
                        'about' => AdminText::get('من نحن', 'About'),
                        'contact' => AdminText::get('تواصل', 'Contact'),
                        'products' => AdminText::get('المنتجات', 'Products'),
                        'collections' => AdminText::get('المجموعات', 'Collections'),
                        'checkout' => AdminText::get('إتمام الشراء', 'Checkout'),
                        'privacy-policy' => AdminText::get('سياسة الخصوصية', 'Privacy Policy'),
                        'delivery-shipping-policy' => AdminText::get('سياسة الشحن والتوصيل', 'Delivery & Shipping Policy'),
                    ])->required()->unique(ignoreRecord: true),
                    Toggle::make('is_indexable')->label(AdminText::get('السماح بالفهرسة', 'Allow search indexing'))->default(true),
                    TextInput::make('canonical_url')->label('Canonical URL')->url()->columnSpanFull(),
                ]),
            ]),
            Tabs::make('seo-translations')->tabs([
                Tab::make('العربية')->schema([
                    TextInput::make('title_ar')->label('عنوان SEO بالعربية')->required(),
                    Textarea::make('description_ar')->label('وصف SEO بالعربية')->required()->rows(4)->maxLength(160),
                ]),
                Tab::make('English')->schema([
                    TextInput::make('title_en')->label('English SEO title')->required(),
                    Textarea::make('description_en')->label('English SEO description')->required()->rows(4)->maxLength(160),
                ]),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('page_key')->label(AdminText::get('الصفحة', 'Page'))->badge()->searchable(),
                TextColumn::make('title_ar')->label('العربية')->limit(35),
                TextColumn::make('title_en')->label('English')->limit(35),
                IconColumn::make('is_indexable')->label(AdminText::get('فهرسة', 'Indexable'))->boolean(),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }

    public static function getPages(): array
    {
        return ['index' => ManagePageSeos::route('/')];
    }
}
