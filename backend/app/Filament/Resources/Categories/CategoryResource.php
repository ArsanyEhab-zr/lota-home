<?php

namespace App\Filament\Resources\Categories;

use App\Filament\Resources\Categories\Pages\ManageCategories;
use App\Filament\Resources\Concerns\HasCatalogTranslations;
use App\Models\Category;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class CategoryResource extends Resource
{
    use HasCatalogTranslations;

    protected static ?string $model = Category::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSquares2x2;

    protected static ?int $navigationSort = 2;

    public static function getNavigationGroup(): ?string
    {
        return static::ui('الكتالوج', 'Catalog');
    }

    public static function getNavigationLabel(): string
    {
        return static::ui('تصنيفات المنتجات', 'Product categories');
    }

    public static function getModelLabel(): string
    {
        return static::ui('تصنيف منتج', 'Product category');
    }

    public static function getPluralModelLabel(): string
    {
        return static::ui('تصنيفات المنتجات', 'Product categories');
    }

    public static function getRecordTitle(?Model $record): string
    {
        return $record instanceof Category ? static::localized($record, 'name') : static::getModelLabel();
    }

    public static function getGloballySearchableAttributes(): array
    {
        return ['name_ar', 'name_en', 'slug'];
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('category-details')
                    ->tabs([
                        Tab::make(static::ui('المعلومات', 'Information'))
                            ->icon(Heroicon::OutlinedSquares2x2)
                            ->schema([
                                Section::make(static::ui('بيانات التصنيف', 'Category details'))
                                    ->description(static::ui('أضف الاسم بكل لغة ليظهر للعميل حسب لغة الموقع.', 'Add each language to show the category in the site language.'))
                                    ->columns(2)
                                    ->schema([
                                        TextInput::make('name_ar')
                                            ->label(static::ui('الاسم بالعربية', 'Arabic name'))
                                            ->requiredWithout('name_en')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'category'));
                                                }
                                            })
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('name_en')
                                            ->label(static::ui('الاسم بالإنجليزية', 'English name'))
                                            ->requiredWithout('name_ar')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'category'));
                                                }
                                            }),
                                        TextInput::make('slug')
                                            ->label(static::ui('الرابط المختصر بالإنجليزية', 'English slug'))
                                            ->required()
                                            ->alphaDash()
                                            ->ascii()
                                            ->maxLength(255)
                                            ->unique(ignoreRecord: true)
                                            ->helperText(static::ui('يُنشأ تلقائيًا ويمكن تعديله عند الحاجة.', 'Generated automatically and editable when needed.')),
                                        TextInput::make('sort_order')
                                            ->label(static::ui('ترتيب الظهور', 'Display order'))
                                            ->numeric()
                                            ->integer()
                                            ->minValue(0)
                                            ->default(0)
                                            ->helperText(static::ui('الرقم الأصغر يظهر أولًا.', 'Lower numbers appear first.')),
                                        Toggle::make('is_active')
                                            ->label(static::ui('ظاهر في الموقع', 'Visible on website'))
                                            ->default(true),
                                    ]),
                            ]),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name_ar')
                    ->label(static::ui('التصنيف', 'Category'))
                    ->state(static fn (Category $record): string => static::localized($record, 'name'))
                    ->description(static fn (Category $record): string => $record->slug)
                    ->searchable(['name_ar', 'name_en', 'slug'])
                    ->sortable(['name_ar', 'name_en']),
                TextColumn::make('products_count')
                    ->label(static::ui('المنتجات', 'Products'))
                    ->counts('products')
                    ->badge(),
                TextColumn::make('sort_order')
                    ->label(static::ui('الترتيب', 'Order'))
                    ->sortable(),
                ToggleColumn::make('is_active')
                    ->label(static::ui('ظاهر', 'Visible')),
            ])
            ->filters([
                TernaryFilter::make('is_active')
                    ->label(static::ui('الظهور', 'Visibility'))
                    ->trueLabel(static::ui('ظاهر', 'Visible'))
                    ->falseLabel(static::ui('مخفي', 'Hidden')),
            ])
            ->defaultSort('sort_order')
            ->recordActions([
                EditAction::make()->label(static::ui('تعديل', 'Edit')),
                DeleteAction::make()->label(static::ui('حذف', 'Delete')),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make()->label(static::ui('حذف المحدد', 'Delete selected')),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageCategories::route('/'),
        ];
    }
}
