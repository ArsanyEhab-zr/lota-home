<?php

namespace App\Filament\Resources\SiteSettings;

use App\Filament\Resources\SiteSettings\Pages\ManageSiteSettings;
use App\Models\SiteSetting;
use App\Support\AdminText;
use App\Support\DeliveryCities;
use BackedEnum;
use Closure;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Component;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class SiteSettingResource extends Resource
{
    protected static ?string $model = SiteSetting::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    public static function getNavigationLabel(): string
    {
        return AdminText::get('إعدادات الموقع', 'Website settings');
    }

    public static function getNavigationGroup(): ?string
    {
        return AdminText::get('الموقع والمحتوى', 'Website & content');
    }

    public static function getModelLabel(): string
    {
        return AdminText::get('إعدادات الموقع', 'Website settings');
    }

    public static function getPluralModelLabel(): string
    {
        return static::getModelLabel();
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Tabs::make('site-settings')->tabs([
                Tab::make(AdminText::get('عام واللغات', 'General & languages'))->schema([
                    Section::make(AdminText::get('هوية الموقع', 'Brand identity'))->schema([
                        Grid::make(2)->schema([
                            TextInput::make('brand_name_ar')->label('اسم العلامة بالعربية')->required(),
                            TextInput::make('brand_name_en')->label('Brand name in English')->required(),
                            FileUpload::make('logo_path')
                                ->label(AdminText::get('الشعار', 'Logo'))
                                ->disk('public')
                                ->directory('site')
                                ->visibility('public')
                                ->image()
                                ->imageEditor()
                                ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                                ->columnSpanFull(),
                        ]),
                    ]),
                    Section::make(AdminText::get('اللغات', 'Languages'))->schema([
                        Grid::make(3)->schema([
                            Toggle::make('ar_enabled')
                                ->label('العربية مفعّلة')
                                ->helperText(AdminText::get('يجب إبقاء لغة واحدة مفعّلة على الأقل.', 'Keep at least one language enabled.'))
                                ->default(true)
                                ->live()
                                ->disabled(static fn (Get $get): bool => $get('en_enabled') === false),
                            Toggle::make('en_enabled')
                                ->label('English enabled')
                                ->helperText(AdminText::get('يجب إبقاء لغة واحدة مفعّلة على الأقل.', 'Keep at least one language enabled.'))
                                ->default(true)
                                ->live()
                                ->disabled(static fn (Get $get): bool => $get('ar_enabled') === false),
                            Select::make('default_locale')
                                ->label(AdminText::get('اللغة الافتراضية', 'Default language'))
                                ->options(['ar' => 'العربية', 'en' => 'English'])
                                ->required(),
                        ]),
                    ]),
                    Section::make(AdminText::get('المبيعات والشحن', 'Sales & shipping'))->schema([
                        Grid::make(3)->schema([
                            TextInput::make('currency')->label(AdminText::get('العملة', 'Currency'))->default('EGP')->required(),
                            Toggle::make('free_shipping_enabled')
                                ->label(AdminText::get('تفعيل الشحن المجاني', 'Enable free shipping'))
                                ->helperText(AdminText::get('عند الإلغاء تُطبّق رسوم التوصيل على جميع الطلبات.', 'When disabled, the delivery fee applies to every order.'))
                                ->default(true)
                                ->live(),
                            TextInput::make('free_shipping_threshold')
                                ->label(AdminText::get('حد الشحن المجاني', 'Free shipping threshold'))
                                ->helperText(AdminText::get('قيمة الطلب التي يبدأ عندها الشحن المجاني.', 'Order amount required to unlock free shipping.'))
                                ->numeric()
                                ->minValue(0)
                                ->required(static fn (Get $get): bool => $get('free_shipping_enabled') !== false)
                                ->disabled(static fn (Get $get): bool => $get('free_shipping_enabled') === false),
                            Repeater::make('payment_methods')
                                ->label(AdminText::get('طرق الدفع', 'Payment methods'))
                                ->helperText(AdminText::get('فعّل الطريقة التي تريد إظهارها للعملاء، ثم اكتب الاسم والوصف بكل لغة.', 'Enable the methods customers can use, then write their name and description in both languages.'))
                                ->schema([
                                    Select::make('id')
                                        ->label(AdminText::get('النوع', 'Type'))
                                        ->options([
                                            'card' => AdminText::get('بطاقة بنكية', 'Card'),
                                            'cod' => AdminText::get('الدفع عند الاستلام', 'Cash on delivery'),
                                            'wallet' => AdminText::get('محفظة إلكترونية', 'Mobile wallet'),
                                        ])
                                        ->required(),
                                    Toggle::make('enabled')
                                        ->label(AdminText::get('مفعّلة للعملاء', 'Enabled for customers'))
                                        ->default(true),
                                    TextInput::make('name_ar')
                                        ->label(AdminText::get('الاسم بالعربية', 'Arabic name'))
                                        ->required(),
                                    TextInput::make('name_en')
                                        ->label(AdminText::get('الاسم بالإنجليزية', 'English name'))
                                        ->required(),
                                    Textarea::make('description_ar')
                                        ->label(AdminText::get('الوصف بالعربية', 'Arabic description'))
                                        ->required()
                                        ->rows(2),
                                    Textarea::make('description_en')
                                        ->label(AdminText::get('الوصف بالإنجليزية', 'English description'))
                                        ->required()
                                        ->rows(2),
                                ])
                                ->columns(2)
                                ->maxItems(3)
                                ->reorderableWithButtons()
                                ->columnSpanFull(),
                        ]),
                        Repeater::make('delivery_cities')
                            ->label(AdminText::get('المحافظات والمدن المتاحة للتوصيل', 'Delivery cities & governorates'))
                            ->helperText(AdminText::get('تظهر العناصر المفعّلة فقط في اختيار عنوان التوصيل. لا تغيّر قيمة مدينة مستخدمة؛ أضف مدينة جديدة بقيمة جديدة.', 'Only enabled items appear when customers choose a delivery address. Do not change the value of an existing city; add a new item with a new value instead.'))
                            ->schema([
                                TextInput::make('value')
                                    ->label(AdminText::get('القيمة المحفوظة', 'Stored value'))
                                    ->helperText(AdminText::get('تُحفظ مع العناوين والطلبات، مثل Cairo.', 'Saved with addresses and orders, e.g. Cairo.'))
                                    ->required()
                                    ->maxLength(100)
                                    ->distinct(),
                                TextInput::make('name_ar')
                                    ->label(AdminText::get('الاسم بالعربية', 'Arabic name'))
                                    ->required()
                                    ->maxLength(100)
                                    ->extraInputAttributes(['dir' => 'rtl']),
                                TextInput::make('name_en')
                                    ->label(AdminText::get('الاسم بالإنجليزية', 'English name'))
                                    ->required()
                                    ->maxLength(100),
                                TextInput::make('delivery_fee')
                                    ->label(AdminText::get('رسوم التوصيل', 'Delivery fee'))
                                    ->numeric()
                                    ->minValue(0)
                                    ->required(),
                                Toggle::make('is_active')
                                    ->label(AdminText::get('متاحة للتوصيل', 'Available for delivery'))
                                    ->default(true),
                            ])
                            ->columns(2)
                            ->default(DeliveryCities::defaults())
                            ->minItems(1)
                            ->reorderableWithButtons()
                            ->addActionLabel(AdminText::get('إضافة محافظة / مدينة', 'Add delivery city'))
                            ->columnSpanFull(),
                    ]),
                    Section::make(AdminText::get('بيانات التواصل', 'Contact details'))->schema([
                        Grid::make(2)->schema([
                            TextInput::make('email')->label(AdminText::get('البريد الإلكتروني', 'Email'))->email(),
                            TextInput::make('phone')->label(AdminText::get('رقم الهاتف', 'Phone'))->tel(),
                            TextInput::make('whatsapp')->label('WhatsApp')->tel(),
                            TextInput::make('address')
                                ->label(AdminText::get('العنوان', 'Address'))
                                ->maxLength(255)
                                ->columnSpanFull(),
                            TextInput::make('whatsapp_display')->label(AdminText::get('رقم واتساب المعروض', 'WhatsApp display number')),
                        ]),
                    ]),
                ]),
                Tab::make('Hero')->schema([
                    Toggle::make('show_hero_image')
                        ->label(AdminText::get('إظهار صورة القسم الرئيسي', 'Show hero image'))
                        ->helperText(AdminText::get('إيقافه يخفي الصورة من الموقع دون حذفها.', 'Turn this off to hide the image from the storefront without deleting it.'))
                        ->default(true),
                    FileUpload::make('hero_image_path')
                        ->label(AdminText::get('الصورة الرئيسية', 'Hero image'))
                        ->disk('public')->directory('site/hero')->visibility('public')->image()->imageEditor()
                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp']),
                    self::localizedTabs('hero', static fn (): array => self::heroFields()),
                ]),
                Tab::make(AdminText::get('عن غزال', 'About'))->schema([
                    Section::make(AdminText::get('قسم عن غزال في الصفحة الرئيسية', 'Home about section'))->schema([
                        Toggle::make('show_about_images')
                            ->label(AdminText::get('إظهار صور قسم وصفحة من نحن', 'Show About section and page images'))
                            ->helperText(AdminText::get('إيقافه يخفي كل صور «من نحن» من الموقع دون حذفها.', 'Turn this off to hide all About images from the storefront without deleting them.'))
                            ->default(true)
                            ->columnSpanFull(),
                        Grid::make(2)->schema([
                            FileUpload::make('about_home_primary_image_path')->label(AdminText::get('الصورة الأساسية', 'Primary image'))->disk('public')->directory('site/about')->visibility('public')->image()->imageEditor(),
                            FileUpload::make('about_home_secondary_image_path')->label(AdminText::get('الصورة الثانوية', 'Secondary image'))->disk('public')->directory('site/about')->visibility('public')->image()->imageEditor(),
                        ]),
                        self::localizedTabs('about_home', static fn (): array => self::aboutHomeFields()),
                    ]),
                    Section::make(AdminText::get('صفحة من نحن', 'About page'))->schema([
                        FileUpload::make('about_page_image_path')->label(AdminText::get('صورة صفحة من نحن', 'About page image'))->disk('public')->directory('site/about')->visibility('public')->image()->imageEditor(),
                        self::localizedTabs('about_page', static fn (): array => self::aboutPageFields()),
                    ]),
                ]),
                Tab::make(AdminText::get('التواصل والفوتر', 'Contact & footer'))->schema([
                    Section::make(AdminText::get('قسم التواصل', 'Contact section'))->schema([
                        self::localizedTabs('contact', static fn (): array => self::contactFields()),
                    ]),
                    Section::make(AdminText::get('الفوتر', 'Footer'))->schema([
                        self::localizedTabs('footer', static fn (): array => self::footerFields()),
                    ]),
                    Section::make(AdminText::get('تسميات التنقل', 'Navigation labels'))->schema([
                        self::localizedTabs('navigation', static fn (): array => self::navigationFields()),
                    ]),
                ]),
            ])->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('brand_name_ar')->label('الاسم بالعربية'),
                TextColumn::make('brand_name_en')->label('English name'),
                TextColumn::make('default_locale')->label(AdminText::get('الافتراضية', 'Default')),
                IconColumn::make('ar_enabled')->label('AR')->boolean(),
                IconColumn::make('en_enabled')->label('EN')->boolean(),
            ])
            ->recordActions([EditAction::make()->label(AdminText::get('تعديل الإعدادات', 'Edit settings'))]);
    }

    public static function canCreate(): bool
    {
        return ! SiteSetting::query()->exists();
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return ['index' => ManageSiteSettings::route('/')];
    }

    /** @return array<int, Component> */
    private static function heroFields(): array
    {
        return [
            TextInput::make('tag')->label(AdminText::get('شارة صغيرة', 'Small badge')),
            Textarea::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
            Textarea::make('subtitle')->label(AdminText::get('الوصف', 'Description'))->rows(3),
            Grid::make(2)->schema([
                TextInput::make('primaryCtaLabel')->label(AdminText::get('نص الزر الأول', 'Primary button label')),
                TextInput::make('primaryCtaUrl')->label(AdminText::get('رابط الزر الأول', 'Primary button URL')),
                TextInput::make('secondaryCtaLabel')->label(AdminText::get('نص الزر الثاني', 'Secondary button label')),
                TextInput::make('secondaryCtaUrl')->label(AdminText::get('رابط الزر الثاني', 'Secondary button URL')),
                TextInput::make('floatingLabel')->label(AdminText::get('النص فوق الصورة', 'Image floating label'))->columnSpanFull(),
            ]),
            Repeater::make('badges')->label(AdminText::get('مزايا مختصرة', 'Short benefits'))->schema([
                TextInput::make('text')->label(AdminText::get('النص', 'Text'))->required(),
            ])->defaultItems(3)->maxItems(3)->reorderable(false),
        ];
    }

    /** @return array<int, Component> */
    private static function aboutHomeFields(): array
    {
        return [
            TextInput::make('tag')->label(AdminText::get('شارة القسم', 'Section badge')),
            TextInput::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
            Textarea::make('p1')->label(AdminText::get('الفقرة الأولى', 'First paragraph'))->required()->rows(3),
            Textarea::make('p2')->label(AdminText::get('الفقرة الثانية', 'Second paragraph'))->required()->rows(3),
            Grid::make(2)->schema([
                TextInput::make('missionTitle')->label(AdminText::get('عنوان الرسالة', 'Mission title')),
                Textarea::make('missionDescription')->label(AdminText::get('وصف الرسالة', 'Mission description'))->rows(2),
                TextInput::make('visionTitle')->label(AdminText::get('عنوان الرؤية', 'Vision title')),
                Textarea::make('visionDescription')->label(AdminText::get('وصف الرؤية', 'Vision description'))->rows(2),
            ]),
        ];
    }

    /** @return array<int, Component> */
    private static function aboutPageFields(): array
    {
        return [
            TextInput::make('tag')->label(AdminText::get('شارة الصفحة', 'Page badge')),
            TextInput::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
            Textarea::make('intro')->label(AdminText::get('المقدمة', 'Introduction'))->rows(3),
            Textarea::make('story')->label(AdminText::get('القصة', 'Story'))->rows(5),
            Repeater::make('pillars')->label(AdminText::get('ركائز العلامة', 'Brand pillars'))->schema([
                Select::make('icon')->label(AdminText::get('الأيقونة', 'Icon'))->options(['craft' => 'Craft', 'quality' => 'Quality', 'care' => 'Care'])->required(),
                TextInput::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
                Textarea::make('description')->label(AdminText::get('الوصف', 'Description'))->required()->rows(2),
            ])->columns(3)->defaultItems(3)->maxItems(5)->reorderableWithButtons(),
        ];
    }

    /** @return array<int, Component> */
    private static function contactFields(): array
    {
        return [
            TextInput::make('tag')->label(AdminText::get('شارة القسم', 'Section badge')),
            TextInput::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
            Textarea::make('subtitle')->label(AdminText::get('الوصف', 'Description'))->rows(3),
            TextInput::make('infoTitle')->label(AdminText::get('عنوان بطاقة التواصل', 'Contact card title')),
            Textarea::make('hours')->label(AdminText::get('ساعات العمل', 'Business hours'))->rows(2),
            TextInput::make('whatsappButtonLabel')->label(AdminText::get('نص زر واتساب', 'WhatsApp button label')),
        ];
    }

    /** @return array<int, Component> */
    private static function footerFields(): array
    {
        return [
            Textarea::make('description')->label(AdminText::get('وصف العلامة', 'Brand description'))->rows(3),
            TextInput::make('copyright')->label(AdminText::get('حقوق النشر', 'Copyright')),
            TextInput::make('madeBy')->label(AdminText::get('نص الاعتماد', 'Credit label')),
            TextInput::make('creditUrl')->label(AdminText::get('رابط الاعتماد', 'Credit URL'))->url(),
            Repeater::make('trustItems')->label(AdminText::get('مزايا الفوتر', 'Footer benefits'))->schema([
                Select::make('icon')->label(AdminText::get('الأيقونة', 'Icon'))->options(['shield' => 'Shield', 'truck' => 'Truck', 'exchange' => 'Exchange'])->required(),
                TextInput::make('title')->label(AdminText::get('العنوان', 'Title'))->required(),
                TextInput::make('description')->label(AdminText::get('الوصف', 'Description'))->required(),
            ])->columns(3)->defaultItems(3)->maxItems(3)->reorderableWithButtons(),
        ];
    }

    /** @return array<int, Component> */
    private static function navigationFields(): array
    {
        return [
            Grid::make(2)->schema([
                TextInput::make('home')->label(AdminText::get('الرئيسية', 'Home')),
                TextInput::make('products')->label(AdminText::get('المنتجات', 'Products')),
                TextInput::make('collections')->label(AdminText::get('المجموعات', 'Collections')),
                TextInput::make('about')->label(AdminText::get('من نحن', 'About')),
                TextInput::make('contact')->label(AdminText::get('تواصل', 'Contact')),
                TextInput::make('orders')->label(AdminText::get('الطلبات', 'Orders')),
            ]),
        ];
    }

    /** @param Closure(): array<int, Component> $fields */
    private static function localizedTabs(string $key, Closure $fields): Tabs
    {
        return Tabs::make($key.'-translations')->tabs([
            Tab::make('العربية')->schema([
                Group::make($fields())->statePath($key.'_ar'),
            ]),
            Tab::make('English')->schema([
                Group::make($fields())->statePath($key.'_en'),
            ]),
        ]);
    }
}
