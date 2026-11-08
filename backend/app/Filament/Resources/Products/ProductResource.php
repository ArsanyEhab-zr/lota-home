<?php

namespace App\Filament\Resources\Products;

use App\Filament\Resources\Concerns\HasCatalogTranslations;
use App\Filament\Resources\Products\Pages\ManageProducts;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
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
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ProductResource extends Resource
{
    use HasCatalogTranslations;

    protected static ?string $model = Product::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingBag;

    protected static ?int $navigationSort = 1;

    public static function getNavigationGroup(): ?string
    {
        return static::ui('الكتالوج', 'Catalog');
    }

    public static function getNavigationLabel(): string
    {
        return static::ui('المنتجات', 'Products');
    }

    public static function getModelLabel(): string
    {
        return static::ui('منتج', 'Product');
    }

    public static function getPluralModelLabel(): string
    {
        return static::ui('المنتجات', 'Products');
    }

    public static function getRecordTitle(?Model $record): string
    {
        return $record instanceof Product ? static::localized($record, 'title') : static::getModelLabel();
    }

    public static function getGloballySearchableAttributes(): array
    {
        return ['title_ar', 'title_en', 'slug'];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->with(['collection', 'category', 'images', 'variants']);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('product-details')
                    ->tabs([
                        Tab::make(static::ui('البيانات الأساسية', 'Basics'))
                            ->icon(Heroicon::OutlinedShoppingBag)
                            ->schema([
                                Section::make(static::ui('بيانات المنتج', 'Product details'))
                                    ->description(static::ui('أدخل المعلومات التي تظهر للعميل أولًا.', 'Enter the customer-facing information first.'))
                                    ->columns(2)
                                    ->schema([
                                        TextInput::make('title_ar')
                                            ->label(static::ui('اسم المنتج بالعربية', 'Arabic product name'))
                                            ->requiredWithout('title_en')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'product'));
                                                }
                                            })
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('title_en')
                                            ->label(static::ui('اسم المنتج بالإنجليزية', 'English product name'))
                                            ->requiredWithout('title_ar')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'product'));
                                                }
                                            }),
                                        TextInput::make('slug')
                                            ->label(static::ui('الرابط المختصر بالإنجليزية', 'English slug'))
                                            ->required()
                                            ->alphaDash()
                                            ->ascii()
                                            ->maxLength(255)
                                            ->unique(ignoreRecord: true)
                                            ->helperText(static::ui('يُنشأ تلقائيًا ويمكن تعديله يدويًا.', 'Generated automatically; you can edit it if needed.')),
                                        Select::make('collection_id')
                                            ->label(static::ui('المجموعة', 'Collection'))
                                            ->relationship('collection', 'title_ar')
                                            ->getOptionLabelFromRecordUsing(static fn (Collection $record): string => static::localized($record, 'title'))
                                            ->searchable(['title_ar', 'title_en'])
                                            ->preload()
                                            ->placeholder(static::ui('بدون مجموعة', 'No collection')),
                                        Select::make('category_id')
                                            ->label(static::ui('التصنيف', 'Category'))
                                            ->relationship('category', 'name_ar')
                                            ->getOptionLabelFromRecordUsing(static fn (Category $record): string => static::localized($record, 'name'))
                                            ->searchable(['name_ar', 'name_en'])
                                            ->preload()
                                            ->placeholder(static::ui('بدون تصنيف', 'No category')),
                                        TextInput::make('price')
                                            ->label(static::ui('السعر', 'Price'))
                                            ->required()
                                            ->numeric()
                                            ->minValue(0)
                                            ->prefix('EGP'),
                                        TextInput::make('compare_at_price')
                                            ->label(static::ui('السعر قبل الخصم', 'Compare-at price'))
                                            ->numeric()
                                            ->minValue(0)
                                            ->prefix('EGP')
                                            ->helperText(static::ui('اختياري، يظهر للمستخدم كسعر قبل الخصم.', 'Optional. Shown as the original price.')),
                                        TextInput::make('currency')
                                            ->label(static::ui('العملة', 'Currency'))
                                            ->default('EGP')
                                            ->required()
                                            ->maxLength(8),
                                        TextInput::make('sort_order')
                                            ->label(static::ui('ترتيب الظهور', 'Display order'))
                                            ->numeric()
                                            ->integer()
                                            ->default(0)
                                            ->minValue(0)
                                            ->helperText(static::ui('الرقم الأصغر يظهر أولًا.', 'Lower numbers appear first.')),
                                    ]),
                                Section::make(static::ui('حالة الظهور', 'Visibility'))
                                    ->columns(3)
                                    ->schema([
                                        Toggle::make('is_active')
                                            ->label(static::ui('ظاهر في الموقع', 'Visible on website'))
                                            ->default(true),
                                        Toggle::make('is_featured')
                                            ->label(static::ui('منتج مميز', 'Featured product'))
                                            ->default(false),
                                        Toggle::make('is_new')
                                            ->label(static::ui('منتج جديد', 'New product'))
                                            ->default(false),
                                    ]),
                            ]),
                        Tab::make(static::ui('العربية', 'Arabic'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Textarea::make('tagline_ar')
                                    ->label(static::ui('وصف قصير بالعربية', 'Arabic short description'))
                                    ->rows(3)
                                    ->maxLength(1000)
                                    ->extraInputAttributes(['dir' => 'rtl']),
                                RichEditor::make('description_ar')
                                    ->label(static::ui('وصف المنتج بالعربية', 'Arabic product description'))
                                    ->disableToolbarButtons(['attachFiles'])
                                    ->extraInputAttributes(['dir' => 'rtl']),
                                Section::make(static::ui('المواصفات بالعربية', 'Arabic specifications'))
                                    ->columns(2)
                                    ->schema([
                                        Textarea::make('material_ar')->label(static::ui('الخامة', 'Material'))->rows(2)->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('hardware_ar')->label(static::ui('الإكسسوارات', 'Hardware'))->rows(2)->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('closure_ar')->label(static::ui('الإغلاق', 'Closure'))->rows(2)->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('strap_ar')->label(static::ui('الحزام', 'Strap'))->rows(2)->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('care_ar')->label(static::ui('العناية', 'Care instructions'))->rows(2)->extraInputAttributes(['dir' => 'rtl'])->columnSpanFull(),
                                    ]),
                            ]),
                        Tab::make(static::ui('الإنجليزية', 'English'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Textarea::make('tagline_en')
                                    ->label(static::ui('وصف قصير بالإنجليزية', 'English short description'))
                                    ->rows(3)
                                    ->maxLength(1000),
                                RichEditor::make('description_en')
                                    ->label(static::ui('وصف المنتج بالإنجليزية', 'English product description'))
                                    ->disableToolbarButtons(['attachFiles']),
                                Section::make(static::ui('المواصفات بالإنجليزية', 'English specifications'))
                                    ->columns(2)
                                    ->schema([
                                        Textarea::make('material_en')->label(static::ui('الخامة', 'Material'))->rows(2),
                                        Textarea::make('hardware_en')->label(static::ui('الإكسسوارات', 'Hardware'))->rows(2),
                                        Textarea::make('closure_en')->label(static::ui('الإغلاق', 'Closure'))->rows(2),
                                        Textarea::make('strap_en')->label(static::ui('الحزام', 'Strap'))->rows(2),
                                        Textarea::make('care_en')->label(static::ui('العناية', 'Care instructions'))->rows(2)->columnSpanFull(),
                                    ]),
                            ]),
                        Tab::make(static::ui('الصور والمخزون', 'Images & stock'))
                            ->icon(Heroicon::OutlinedPhoto)
                            ->schema([
                                Section::make(static::ui('الأبعاد', 'Dimensions'))
                                    ->columns(3)
                                    ->schema([
                                        TextInput::make('width')->label(static::ui('العرض', 'Width'))->maxLength(255),
                                        TextInput::make('height')->label(static::ui('الارتفاع', 'Height'))->maxLength(255),
                                        TextInput::make('depth')->label(static::ui('العمق', 'Depth'))->maxLength(255),
                                    ]),
                                Repeater::make('images')
                                    ->label(static::ui('صور المنتج', 'Product images'))
                                    ->relationship()
                                    ->orderColumn('sort_order')
                                    ->defaultItems(0)
                                    ->minItems(1)
                                    ->required()
                                    ->addActionLabel(static::ui('إضافة صورة', 'Add image'))
                                    ->itemLabel(static fn (array $state): string => ($state['alt_ar'] ?? null) ?: (($state['alt_en'] ?? null) ?: static::ui('صورة المنتج', 'Product image')))
                                    ->reorderableWithButtons()
                                    ->collapsible()
                                    ->columns(2)
                                    ->schema([
                                        FileUpload::make('image_path')
                                            ->label(static::ui('الصورة', 'Image'))
                                            ->image()
                                            ->imageEditor()
                                            ->disk('public')
                                            ->directory('products/images')
                                            ->visibility('public')
                                            ->required()
                                            ->columnSpanFull(),
                                        TextInput::make('alt_ar')->label(static::ui('وصف الصورة بالعربية', 'Arabic image alt text'))->maxLength(255)->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('alt_en')->label(static::ui('وصف الصورة بالإنجليزية', 'English image alt text'))->maxLength(255),
                                    ]),
                                Repeater::make('variants')
                                    ->label(static::ui('اللون والمخزون', 'Color & stock'))
                                    ->relationship(modifyQueryUsing: static fn (Builder $query): Builder => $query->orderBy('sort_order')->orderBy('id')->limit(1))
                                    ->defaultItems(1)
                                    ->minItems(1)
                                    ->maxItems(1)
                                    ->addable(false)
                                    ->deletable(false)
                                    ->itemLabel(static fn (array $state): string => ($state['color_ar'] ?? null) ?: (($state['color_en'] ?? null) ?: ($state['sku'] ?? static::ui('متغير', 'Variant'))))
                                    ->collapsible()
                                    ->columns(2)
                                    ->schema([
                                        TextInput::make('color_ar')->label(static::ui('اللون بالعربية', 'Arabic color'))->maxLength(255)->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('color_en')->label(static::ui('اللون بالإنجليزية', 'English color'))->maxLength(255),
                                        TextInput::make('color_hex')
                                            ->label(static::ui('كود اللون', 'Color hex'))
                                            ->placeholder('#000000')
                                            ->regex('/^#(?:[0-9a-fA-F]{3}){1,2}$/'),
                                        TextInput::make('sku')
                                            ->label('SKU')
                                            ->required()
                                            ->maxLength(255)
                                            ->unique(ignoreRecord: true),
                                        TextInput::make('stock')
                                            ->label(static::ui('الكمية المتاحة', 'Available stock'))
                                            ->numeric()
                                            ->integer()
                                            ->minValue(0)
                                            ->default(0),
                                        Toggle::make('is_active')->label(static::ui('متاح للشراء', 'Available for purchase'))->default(true),
                                    ]),
                            ]),
                        Tab::make('SEO')
                            ->icon(Heroicon::OutlinedMagnifyingGlass)
                            ->schema([
                                Section::make(static::ui('إعدادات محركات البحث', 'Search engine settings'))
                                    ->columns(2)
                                    ->schema([
                                        TextInput::make('seo_title_ar')->label(static::ui('عنوان SEO بالعربية', 'Arabic SEO title'))->maxLength(255)->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('seo_title_en')->label(static::ui('عنوان SEO بالإنجليزية', 'English SEO title'))->maxLength(255),
                                        Textarea::make('meta_description_ar')->label(static::ui('وصف Meta بالعربية', 'Arabic meta description'))->rows(3)->maxLength(1000)->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('meta_description_en')->label(static::ui('وصف Meta بالإنجليزية', 'English meta description'))->rows(3)->maxLength(1000),
                                    ]),
                            ]),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('cover_image')
                    ->label(static::ui('الصورة', 'Image'))
                    ->state(static fn (Product $record): ?string => $record->coverImagePath())
                    ->disk('public'),
                TextColumn::make('title_ar')
                    ->label(static::ui('المنتج', 'Product'))
                    ->state(static fn (Product $record): string => static::localized($record, 'title'))
                    ->description(static fn (Product $record): string => $record->slug)
                    ->searchable(['title_ar', 'title_en', 'slug'])
                    ->sortable(['title_ar', 'title_en'])
                    ->limit(55),
                TextColumn::make('collection')
                    ->label(static::ui('المجموعة', 'Collection'))
                    ->state(static fn (Product $record): string => $record->collection ? static::localized($record->collection, 'title') : '—')
                    ->toggleable(),
                TextColumn::make('category')
                    ->label(static::ui('التصنيف', 'Category'))
                    ->state(static fn (Product $record): string => $record->category ? static::localized($record->category, 'name') : '—')
                    ->toggleable(),
                TextColumn::make('price')
                    ->label(static::ui('السعر', 'Price'))
                    ->money(static fn (Product $record): string => $record->currency)
                    ->sortable(),
                TextColumn::make('stock')
                    ->label(static::ui('المخزون', 'Stock'))
                    ->state(static fn (Product $record): int => $record->availableStock())
                    ->badge()
                    ->color(static fn (int $state): string => $state > 0 ? 'success' : 'danger'),
                IconColumn::make('is_featured')
                    ->label(static::ui('مميز', 'Featured'))
                    ->boolean()
                    ->toggleable(),
                IconColumn::make('is_new')
                    ->label(static::ui('جديد', 'New'))
                    ->boolean()
                    ->toggleable(),
                ToggleColumn::make('is_active')
                    ->label(static::ui('ظاهر', 'Visible')),
            ])
            ->filters([
                SelectFilter::make('collection_id')
                    ->label(static::ui('المجموعة', 'Collection'))
                    ->relationship('collection', 'title_ar')
                    ->getOptionLabelFromRecordUsing(static fn (Collection $record): string => static::localized($record, 'title'))
                    ->searchable(),
                SelectFilter::make('category_id')
                    ->label(static::ui('التصنيف', 'Category'))
                    ->relationship('category', 'name_ar')
                    ->getOptionLabelFromRecordUsing(static fn (Category $record): string => static::localized($record, 'name'))
                    ->searchable(),
                TernaryFilter::make('is_active')
                    ->label(static::ui('الظهور', 'Visibility'))
                    ->trueLabel(static::ui('ظاهر', 'Visible'))
                    ->falseLabel(static::ui('مخفي', 'Hidden')),
                TernaryFilter::make('is_featured')
                    ->label(static::ui('المنتجات المميزة', 'Featured products'))
                    ->trueLabel(static::ui('مميز', 'Featured'))
                    ->falseLabel(static::ui('غير مميز', 'Not featured')),
            ])
            ->defaultSort('sort_order')
            ->recordActions([
                EditAction::make()
                    ->label(static::ui('تعديل', 'Edit'))
                    ->action(static function (array $data, Product $record, Schema $schema): void {
                        $record->update($data);
                        $schema->model($record)->saveRelationships();
                    }),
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
            'index' => ManageProducts::route('/'),
        ];
    }
}
