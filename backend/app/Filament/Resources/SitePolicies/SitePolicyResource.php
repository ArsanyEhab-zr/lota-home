<?php

namespace App\Filament\Resources\SitePolicies;

use App\Filament\Resources\SitePolicies\Pages\ManageSitePolicies;
use App\Models\SitePolicy;
use App\Support\AdminText;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class SitePolicyResource extends Resource
{
    protected static ?string $model = SitePolicy::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?int $navigationSort = 6;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('سياسات الموقع', 'Site policies');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الموقع والمحتوى', 'Website & content');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('سياسة الموقع', 'Site policy');
    }

    public static function getPluralModelLabel(): string
    {
        return static::getNavigationLabel();
    }

    public static function getRecordTitle(?Model $record): string
    {
        if (! $record instanceof SitePolicy) {
            return static::getModelLabel();
        }

        $locale = app()->getLocale() === 'ar' ? 'ar' : 'en';
        $fallback = $locale === 'ar' ? 'en' : 'ar';

        return (string) ($record->{'title_'.$locale} ?: $record->{'title_'.$fallback} ?: static::getModelLabel());
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make(AdminText::get('الصفحة وتاريخ التحديث', 'Page and update date'))
                ->columns(2)
                ->schema([
                    Select::make('policy_key')
                        ->label(AdminText::get('الصفحة', 'Page'))
                        ->options(static::policyOptions())
                        ->disabled()
                        ->dehydrated(false),
                    DatePicker::make('last_updated_at')
                        ->label(AdminText::get('تاريخ آخر تحديث', 'Last updated date'))
                        ->required()
                        ->native(false),
                ]),
            Tabs::make('policy-translations')->tabs([
                Tab::make('العربية')
                    ->icon(Heroicon::OutlinedLanguage)
                    ->schema(static::translationFields('ar')),
                Tab::make('English')
                    ->icon(Heroicon::OutlinedLanguage)
                    ->schema(static::translationFields('en')),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('policy_key')
                    ->label(AdminText::get('الصفحة', 'Page'))
                    ->formatStateUsing(static fn (string $state): string => static::policyOptions()[$state] ?? $state)
                    ->badge(),
                TextColumn::make('title_ar')->label('العربية')->limit(40),
                TextColumn::make('title_en')->label('English')->limit(40),
                TextColumn::make('last_updated_at')
                    ->label(AdminText::get('آخر تحديث', 'Last updated'))
                    ->date('Y-m-d')
                    ->sortable(),
            ])
            ->recordActions([
                EditAction::make()->label(AdminText::get('تعديل', 'Edit')),
            ]);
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
        return [
            'index' => ManageSitePolicies::route('/'),
        ];
    }

    /** @return array<string, string> */
    private static function policyOptions(): array
    {
        return [
            'privacy-policy' => AdminText::get('سياسة الخصوصية', 'Privacy Policy'),
            'delivery-shipping-policy' => AdminText::get('سياسة الشحن والتوصيل', 'Delivery & Shipping Policy'),
        ];
    }

    /** @return array<int, mixed> */
    private static function translationFields(string $locale): array
    {
        $isArabic = $locale === 'ar';
        $suffix = '_'.$locale;
        $direction = $isArabic ? 'rtl' : 'ltr';
        $sectionLabel = $isArabic ? 'قسم' : 'Section';
        $paragraphLabel = $isArabic ? 'فقرة' : 'Paragraph';
        $itemLabel = $isArabic ? 'نقطة' : 'List item';

        return [
            Section::make($isArabic ? 'مقدمة الصفحة' : 'Page introduction')
                ->schema([
                    TextInput::make('eyebrow'.$suffix)
                        ->label($isArabic ? 'التصنيف الصغير' : 'Eyebrow')
                        ->required()
                        ->maxLength(255)
                        ->extraInputAttributes(['dir' => $direction]),
                    TextInput::make('title'.$suffix)
                        ->label($isArabic ? 'العنوان' : 'Title')
                        ->required()
                        ->maxLength(255)
                        ->extraInputAttributes(['dir' => $direction]),
                    Textarea::make('intro'.$suffix)
                        ->label($isArabic ? 'المقدمة' : 'Introduction')
                        ->required()
                        ->rows(4)
                        ->extraInputAttributes(['dir' => $direction]),
                ]),
            Section::make($isArabic ? 'محتوى السياسة' : 'Policy content')
                ->description($isArabic
                    ? 'أضيفي الأقسام والفقرات والنقاط بالترتيب الذي تريدينه أن يظهر في الصفحة.'
                    : 'Add sections, paragraphs, and list items in the order they should appear on the public page.')
                ->schema([
                    Repeater::make('sections'.$suffix)
                        ->label($isArabic ? 'الأقسام' : 'Sections')
                        ->required()
                        ->minItems(1)
                        ->schema([
                            TextInput::make('title')
                                ->label($isArabic ? 'عنوان القسم' : 'Section title')
                                ->required()
                                ->maxLength(255)
                                ->extraInputAttributes(['dir' => $direction]),
                            Repeater::make('paragraphs')
                                ->label($isArabic ? 'الفقرات' : 'Paragraphs')
                                ->simple(
                                    Textarea::make('paragraph')
                                        ->label($paragraphLabel)
                                        ->required()
                                        ->rows(3)
                                        ->extraInputAttributes(['dir' => $direction]),
                                )
                                ->addActionLabel($isArabic ? 'إضافة فقرة' : 'Add paragraph')
                                ->reorderableWithButtons(),
                            Repeater::make('items')
                                ->label($isArabic ? 'النقاط' : 'List items')
                                ->simple(
                                    Textarea::make('item')
                                        ->label($itemLabel)
                                        ->required()
                                        ->rows(2)
                                        ->extraInputAttributes(['dir' => $direction]),
                                )
                                ->addActionLabel($isArabic ? 'إضافة نقطة' : 'Add item')
                                ->reorderableWithButtons(),
                        ])
                        ->itemLabel(static fn (array $state): string => (string) ($state['title'] ?? $sectionLabel.' '.($state['id'] ?? '')))
                        ->addActionLabel($isArabic ? 'إضافة قسم' : 'Add section')
                        ->reorderableWithButtons()
                        ->collapsible(),
                ]),
        ];
    }
}
