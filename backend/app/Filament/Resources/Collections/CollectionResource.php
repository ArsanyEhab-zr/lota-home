<?php

namespace App\Filament\Resources\Collections;

use App\Filament\Resources\Collections\Pages\ManageCollections;
use App\Filament\Resources\Concerns\HasCatalogTranslations;
use App\Models\Collection;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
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
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class CollectionResource extends Resource
{
    use HasCatalogTranslations;

    protected static ?string $model = Collection::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static ?int $navigationSort = 3;

    public static function getNavigationGroup(): ?string
    {
        return static::ui('الكتالوج', 'Catalog');
    }

    public static function getNavigationLabel(): string
    {
        return static::ui('المجموعات', 'Collections');
    }

    public static function getModelLabel(): string
    {
        return static::ui('مجموعة', 'Collection');
    }

    public static function getPluralModelLabel(): string
    {
        return static::ui('المجموعات', 'Collections');
    }

    public static function getRecordTitle(?Model $record): string
    {
        return $record instanceof Collection ? static::localized($record, 'title') : static::getModelLabel();
    }

    public static function getGloballySearchableAttributes(): array
    {
        return ['title_ar', 'title_en', 'slug'];
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('collection-details')
                    ->tabs([
                        Tab::make(static::ui('البيانات الأساسية', 'Basics'))
                            ->icon(Heroicon::OutlinedRectangleStack)
                            ->schema([
                                Section::make(static::ui('بيانات المجموعة', 'Collection details'))
                                    ->description(static::ui('المجموعة تساعدك على تجميع منتجات متشابهة في صفحة واحدة.', 'A collection groups related products on a single page.'))
                                    ->columns(2)
                                    ->schema([
                                        TextInput::make('title_ar')
                                            ->label(static::ui('العنوان بالعربية', 'Arabic title'))
                                            ->requiredWithout('title_en')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'collection'));
                                                }
                                            })
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('title_en')
                                            ->label(static::ui('العنوان بالإنجليزية', 'English title'))
                                            ->requiredWithout('title_ar')
                                            ->maxLength(255)
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(static function (?string $state, Get $get, Set $set): void {
                                                if (blank($get('slug'))) {
                                                    $set('slug', static::slugFrom($state, 'collection'));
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
                                        FileUpload::make('cover_image_path')
                                            ->label(static::ui('صورة الغلاف', 'Cover image'))
                                            ->image()
                                            ->imageEditor()
                                            ->disk('public')
                                            ->directory('collections')
                                            ->visibility('public')
                                            ->required()
                                            ->columnSpanFull(),
                                    ]),
                                Section::make(static::ui('حالة الظهور', 'Visibility'))
                                    ->columns(2)
                                    ->schema([
                                        Toggle::make('is_active')
                                            ->label(static::ui('ظاهر في الموقع', 'Visible on website'))
                                            ->default(true),
                                        Toggle::make('is_featured')
                                            ->label(static::ui('مجموعة مميزة', 'Featured collection'))
                                            ->default(false),
                                    ]),
                            ]),
                        Tab::make(static::ui('العربية', 'Arabic'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                RichEditor::make('description_ar')
                                    ->label(static::ui('وصف المجموعة بالعربية', 'Arabic collection description'))
                                    ->disableToolbarButtons(['attachFiles'])
                                    ->extraInputAttributes(['dir' => 'rtl']),
                            ]),
                        Tab::make(static::ui('الإنجليزية', 'English'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                RichEditor::make('description_en')
                                    ->label(static::ui('وصف المجموعة بالإنجليزية', 'English collection description'))
                                    ->disableToolbarButtons(['attachFiles']),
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
                ImageColumn::make('cover_image_path')
                    ->label(static::ui('الصورة', 'Image'))
                    ->disk('public')
                    ->square(),
                TextColumn::make('title_ar')
                    ->label(static::ui('المجموعة', 'Collection'))
                    ->state(static fn (Collection $record): string => static::localized($record, 'title'))
                    ->description(static fn (Collection $record): string => $record->slug)
                    ->searchable(['title_ar', 'title_en', 'slug'])
                    ->sortable(['title_ar', 'title_en'])
                    ->limit(55),
                TextColumn::make('products_count')
                    ->label(static::ui('المنتجات', 'Products'))
                    ->counts('products')
                    ->badge(),
                IconColumn::make('is_featured')
                    ->label(static::ui('مميزة', 'Featured'))
                    ->boolean(),
                TextColumn::make('sort_order')
                    ->label(static::ui('الترتيب', 'Order'))
                    ->sortable(),
                ToggleColumn::make('is_active')
                    ->label(static::ui('ظاهرة', 'Visible')),
            ])
            ->filters([
                TernaryFilter::make('is_active')
                    ->label(static::ui('الظهور', 'Visibility'))
                    ->trueLabel(static::ui('ظاهر', 'Visible'))
                    ->falseLabel(static::ui('مخفي', 'Hidden')),
                TernaryFilter::make('is_featured')
                    ->label(static::ui('المجموعات المميزة', 'Featured collections'))
                    ->trueLabel(static::ui('مميزة', 'Featured'))
                    ->falseLabel(static::ui('غير مميزة', 'Not featured')),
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
            'index' => ManageCollections::route('/'),
        ];
    }
}
