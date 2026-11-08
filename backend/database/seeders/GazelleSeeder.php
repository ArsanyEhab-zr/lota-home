<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Collection;
use App\Models\PageSeo;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\SitePolicy;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Models\User;
use App\Support\DeliveryCities;
use App\Support\PolicyContentDefaults;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class GazelleSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $this->seedAdministrator();
            $this->seedSiteSettings();
            $this->seedSocialLinks();
            $this->seedPageSeo();
            $this->seedSitePolicies();

            $collections = $this->seedCollections();
            $categories = $this->seedProductCategories();
            $this->seedProducts($collections, $categories);

        });
    }

    private function seedAdministrator(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Gazelle Administrator',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
        );
    }

    private function seedSiteSettings(): void
    {
        $settings = SiteSetting::query()->firstOrNew();

        $settings->fill([
            'brand_name_ar' => 'غزال',
            'brand_name_en' => 'Gazelle',
            'logo_path' => 'seed/site/logo.webp',
            'email' => 'ghgmm77@gmail.com',
            'phone' => '01120266681',
            'whatsapp' => '+201229554115',
            'whatsapp_display' => '+201229554115',
            'address' => 'Egypt , Alexandria, Egypt, 21524',
            'default_locale' => 'ar',
            'ar_enabled' => true,
            'en_enabled' => true,
            'currency' => 'EGP',
            'free_shipping_enabled' => true,
            'free_shipping_threshold' => 3000,
            'delivery_fee' => 100,
            'delivery_cities' => DeliveryCities::defaults(),
            'payment_methods' => [
                [
                    'id' => 'card',
                    'enabled' => true,
                    'name_ar' => 'بطاقة بنكية',
                    'name_en' => 'Debit / Credit Card',
                    'description_ar' => 'دفع آمن وفوري عبر بطاقات فيزا وماستركارد وميزة.',
                    'description_en' => 'Secure instant checkout via Visa, Mastercard, and Meeza.',
                ],
                [
                    'id' => 'cod',
                    'enabled' => true,
                    'name_ar' => 'الدفع عند الاستلام',
                    'name_en' => 'Cash on Delivery',
                    'description_ar' => 'ادفع نقدًا عند استلام طلبك ومعاينته.',
                    'description_en' => 'Pay in cash when your order is delivered.',
                ],
                [
                    'id' => 'wallet',
                    'enabled' => true,
                    'name_ar' => 'المحافظ الإلكترونية',
                    'name_en' => 'Mobile Wallet',
                    'description_ar' => 'تحويل فوري عبر إنستاباي أو فودافون كاش.',
                    'description_en' => 'Instant transfer through InstaPay or Vodafone Cash.',
                ],
            ],
            'navigation_ar' => [
                'home' => 'الرئيسية',
                'products' => 'الحقائب',
                'collections' => 'التشكيلات',
                'about' => 'عن غزال',
                'contact' => 'تواصل معنا',
                'orders' => 'طلباتي',
            ],
            'navigation_en' => [
                'home' => 'Home',
                'products' => 'Handbags',
                'collections' => 'Collections',
                'about' => 'About Gazelle',
                'contact' => 'Contact us',
                'orders' => 'My orders',
            ],
            'hero_ar' => [
                'tag' => 'حرفية تُصنع لتدوم',
                'title' => 'أناقة تتحرك معكِ',
                'subtitle' => 'حقائب جلدية فاخرة صُممت بعناية لترافق تفاصيل يومكِ وتبقى جزءاً من قصتكِ لسنوات طويلة.',
                'primaryCtaLabel' => 'تسوّقي الحقائب',
                'primaryCtaUrl' => '/products',
                'secondaryCtaLabel' => 'اكتشفي قصتنا',
                'secondaryCtaUrl' => '/about',
                'floatingLabel' => 'مجموعة ربيع وصيف 2026',
                'badges' => [
                    ['text' => 'جلد طبيعي فاخر'],
                    ['text' => 'صناعة يدوية دقيقة'],
                    ['text' => 'توصيل آمن داخل مصر'],
                ],
            ],
            'hero_en' => [
                'tag' => 'Crafted to last',
                'title' => 'Elegance that moves with you',
                'subtitle' => 'Luxury leather handbags thoughtfully designed for every part of your day and made to become part of your story for years to come.',
                'primaryCtaLabel' => 'Shop handbags',
                'primaryCtaUrl' => '/products',
                'secondaryCtaLabel' => 'Discover our story',
                'secondaryCtaUrl' => '/about',
                'floatingLabel' => 'Spring / Summer 2026',
                'badges' => [
                    ['text' => 'Premium natural leather'],
                    ['text' => 'Meticulous handcraft'],
                    ['text' => 'Secure delivery across Egypt'],
                ],
            ],
            'hero_image_path' => 'seed/site/hero/gazelle-hero.webp',
            'about_home_ar' => [
                'tag' => 'عن غزال',
                'title' => 'حقيبة تحمل حضوركِ بهدوء',
                'p1' => 'في غزال نرى الحقيبة كقطعة شخصية ترافق لحظاتكِ اليومية، لذلك نبدأ كل تصميم من احتياج حقيقي وننهيه بتفاصيل لا تُنسى.',
                'p2' => 'نجمع بين الحرفية الجلدية الراقية والروح العصرية لنصنع قطعاً عملية وأنيقة تتجاوز المواسم.',
                'missionTitle' => 'رسالتنا',
                'missionDescription' => 'تقديم قطع جلدية فاخرة تمنح كل سيدة حرية الحركة والثقة في أسلوبها.',
                'visionTitle' => 'رؤيتنا',
                'visionDescription' => 'أن تصبح غزال اسماً عربياً موثوقاً للأناقة الهادئة والحرفية الأصيلة.',
            ],
            'about_home_en' => [
                'tag' => 'About Gazelle',
                'title' => 'A bag with a quiet presence',
                'p1' => 'At Gazelle, a handbag is a personal companion. Every design starts with a real need and ends with details that stay with you.',
                'p2' => 'We bring refined leathercraft and a modern spirit together in practical, elegant pieces that outlive seasons.',
                'missionTitle' => 'Our mission',
                'missionDescription' => 'To create luxury leather pieces that give every woman freedom of movement and confidence in her style.',
                'visionTitle' => 'Our vision',
                'visionDescription' => 'To become a trusted Arab name for quiet elegance and enduring craftsmanship.',
            ],
            'about_home_primary_image_path' => 'seed/site/about/home-primary.webp',
            'about_home_secondary_image_path' => 'seed/site/about/home-secondary.webp',
            'about_page_ar' => [
                'tag' => 'حكاية غزال',
                'title' => 'حرفية مصرية بروح عصرية',
                'intro' => 'وُلدت غزال من شغف بالجلد الطبيعي ورغبة في تقديم حقائب تحمل البساطة والثقة في آن واحد.',
                'story' => 'نؤمن بأن أجمل القطع لا تحتاج إلى ضجيج. لهذا نعمل مع حرفيين مهرة على تصميمات متوازنة، بخامات مختارة وتفاصيل عملية، لترافقكِ من أول يوم وتزداد جمالاً مع الوقت.',
                'pillars' => [
                    [
                        'icon' => 'craft',
                        'title' => 'حرفية حقيقية',
                        'description' => 'خياطة دقيقة وتشطيبات يدوية تمنح كل قطعة شخصيتها الخاصة.',
                    ],
                    [
                        'icon' => 'quality',
                        'title' => 'جودة تدوم',
                        'description' => 'جلود وإكسسوارات نختبرها بعناية لتبقى الحقيبة رفيقة موثوقة.',
                    ],
                    [
                        'icon' => 'care',
                        'title' => 'صنع بحب',
                        'description' => 'نهتم بالتفاصيل التي تلمسينها كل يوم، من البطانة إلى التغليف.',
                    ],
                ],
            ],
            'about_page_en' => [
                'tag' => 'The Gazelle story',
                'title' => 'Egyptian craft, modern spirit',
                'intro' => 'Gazelle was born from a love of natural leather and a desire to create handbags that feel both simple and confident.',
                'story' => 'We believe the most beautiful pieces never need to be loud. Our skilled makers create balanced designs in selected materials with practical details, ready to accompany you from day one and become more beautiful with time.',
                'pillars' => [
                    [
                        'icon' => 'craft',
                        'title' => 'True craftsmanship',
                        'description' => 'Precise stitching and hand-finished details give every piece its own character.',
                    ],
                    [
                        'icon' => 'quality',
                        'title' => 'Quality that lasts',
                        'description' => 'Leather and hardware are chosen and tested to remain dependable companions.',
                    ],
                    [
                        'icon' => 'care',
                        'title' => 'Made with care',
                        'description' => 'We care for the daily details, from the lining you touch to the wrapping you receive.',
                    ],
                ],
            ],
            'about_page_image_path' => 'seed/site/about/about-page.webp',
            'contact_ar' => [
                'tag' => 'نحن هنا لمساعدتكِ',
                'title' => 'تواصلي مع فريق غزال',
                'subtitle' => 'سواء كنتِ تحتاجين إلى مساعدة قبل الطلب أو نصيحة للعناية بحقيبتكِ، يسعدنا الحديث معكِ.',
                'infoTitle' => 'خدمة عملاء غزال',
                'hours' => 'من السبت إلى الخميس، 10 صباحاً حتى 8 مساءً.',
                'whatsappButtonLabel' => 'تحدثي معنا عبر واتساب',
            ],
            'contact_en' => [
                'tag' => 'We are here to help',
                'title' => 'Speak with the Gazelle team',
                'subtitle' => 'Whether you need help before ordering or advice on caring for your bag, we would love to hear from you.',
                'infoTitle' => 'Gazelle customer care',
                'hours' => 'Saturday to Thursday, 10:00 AM to 8:00 PM.',
                'whatsappButtonLabel' => 'Chat with us on WhatsApp',
            ],
            'footer_ar' => [
                'description' => 'غزال علامة حقائب جلدية فاخرة تجمع بين الحرفية الهادئة والتصميم العملي العصري.',
                'copyright' => '© 2026 غزال. جميع الحقوق محفوظة.',
                'madeBy' => 'صُنع بحب في مصر',
                'creditUrl' => null,
                'trustItems' => [
                    ['icon' => 'shield', 'title' => 'دفع آمن', 'description' => 'طرق دفع موثوقة ومحمية'],
                    ['icon' => 'truck', 'title' => 'شحن داخل مصر', 'description' => 'توصيل سريع وآمن لباب المنزل'],
                    ['icon' => 'exchange', 'title' => 'استبدال سهل', 'description' => 'دعم واضح عند الحاجة للمساعدة'],
                ],
            ],
            'footer_en' => [
                'description' => 'Gazelle is a luxury leather handbag label where quiet craft meets practical contemporary design.',
                'copyright' => '© 2026 Gazelle. All rights reserved.',
                'madeBy' => 'Made with care in Egypt',
                'creditUrl' => null,
                'trustItems' => [
                    ['icon' => 'shield', 'title' => 'Secure payment', 'description' => 'Trusted, protected payment methods'],
                    ['icon' => 'truck', 'title' => 'Delivery across Egypt', 'description' => 'Fast, secure delivery to your door'],
                    ['icon' => 'exchange', 'title' => 'Easy exchanges', 'description' => 'Clear support whenever you need it'],
                ],
            ],
        ]);

        $settings->save();
    }

    private function seedSocialLinks(): void
    {
        SocialLink::query()->updateOrCreate(
            ['platform' => 'facebook'],
            [
                'url' => 'https://www.facebook.com/share/1CtSk7GNuh',
                'is_active' => true,
                'sort_order' => 1,
            ],
        );

        SocialLink::query()->updateOrCreate(
            ['platform' => 'instagram'],
            [
                'url' => 'https://www.instagram.com/gazelle.leathers?igsi=MWFoYjdleXZ6c2o2YQ==',
                'is_active' => true,
                'sort_order' => 2,
            ],
        );
    }

    private function seedPageSeo(): void
    {
        $pages = [
            'home' => [
                'title_ar' => 'غزال | حقائب جلدية فاخرة',
                'title_en' => 'Gazelle | Luxury Leather Handbags',
                'description_ar' => 'اكتشفي حقائب غزال الجلدية الفاخرة، المصممة بحرفية هادئة لترافقكِ كل يوم.',
                'description_en' => 'Discover Gazelle luxury leather handbags, quietly crafted to accompany every part of your day.',
            ],
            'about' => [
                'title_ar' => 'عن غزال | الحرفية وراء كل حقيبة',
                'title_en' => 'About Gazelle | The Craft Behind Every Bag',
                'description_ar' => 'تعرّفي إلى حكاية غزال وفلسفتنا في تصميم حقائب جلدية عملية وأنيقة.',
                'description_en' => 'Meet Gazelle and discover our approach to practical, elegant leather handbags.',
            ],
            'contact' => [
                'title_ar' => 'تواصل معنا | غزال',
                'title_en' => 'Contact Us | Gazelle',
                'description_ar' => 'تواصلي مع فريق غزال للمساعدة في الطلبات والعناية بالحقائب.',
                'description_en' => 'Speak with the Gazelle team for order support and handbag care advice.',
            ],
            'products' => [
                'title_ar' => 'حقائب غزال | تصاميم جلدية فاخرة',
                'title_en' => 'Gazelle Handbags | Luxury Leather Designs',
                'description_ar' => 'تسوّقي تشكيلة غزال من حقائب التوت والكتف والسهرة والسفر.',
                'description_en' => 'Shop Gazelle totes, shoulder bags, evening pieces, and travel companions.',
            ],
            'collections' => [
                'title_ar' => 'تشكيلات غزال | اختاري أسلوبكِ',
                'title_en' => 'Gazelle Collections | Find Your Style',
                'description_ar' => 'اكتشفي تشكيلات حقائب غزال المصممة لكل مناسبة ولحظة.',
                'description_en' => 'Explore Gazelle handbag collections, curated for every occasion and moment.',
            ],
            'checkout' => [
                'title_ar' => 'إتمام الطلب | غزال',
                'title_en' => 'Checkout | Gazelle',
                'description_ar' => 'أكملي طلبكِ من غزال بخطوات بسيطة وآمنة.',
                'description_en' => 'Complete your Gazelle order in a few simple, secure steps.',
            ],
            'privacy-policy' => [
                'title_ar' => 'سياسة الخصوصية | غزال',
                'title_en' => 'Privacy Policy | Gazelle',
                'description_ar' => 'تعرّفي على سياسة خصوصية غزال وكيف نحمي بياناتك الشخصية عند التسوق.',
                'description_en' => 'Learn how Gazelle collects, uses, and protects your personal information when you shop with us.',
            ],
            'delivery-shipping-policy' => [
                'title_ar' => 'سياسة الشحن والتوصيل | غزال',
                'title_en' => 'Delivery & Shipping Policy | Gazelle',
                'description_ar' => 'اطّلعي على سياسة الشحن والتوصيل في غزال، بما في ذلك المواعيد والرسوم وخيارات التوصيل داخل مصر.',
                'description_en' => 'Review Gazelle delivery and shipping details, including delivery times, fees, and options across Egypt.',
            ],
        ];

        foreach ($pages as $pageKey => $content) {
            PageSeo::query()->updateOrCreate(
                ['page_key' => $pageKey],
                [
                    ...$content,
                    'canonical_url' => null,
                    'is_indexable' => true,
                ],
            );
        }
    }

    private function seedSitePolicies(): void
    {
        foreach (PolicyContentDefaults::pages() as $policy) {
            SitePolicy::query()->updateOrCreate(
                ['policy_key' => $policy['policy_key']],
                $policy,
            );
        }
    }

    /** @return array<string, Collection> */
    private function seedCollections(): array
    {
        $items = [
            [
                'slug' => 'the-signature-collection',
                'title_ar' => 'مجموعة التوقيع الفاخرة',
                'title_en' => 'The Signature Collection',
                'description_ar' => 'تصاميم أيقونية منحوتة تجسد جوهر الحرفية الراقية والبساطة العصرية لعلامة غزال.',
                'description_en' => 'Iconic sculptural silhouettes embodying the essence of Gazelle’s minimalist leathercraft.',
                'cover_image_path' => 'seed/collections/the-signature-collection.webp',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'evening-and-gala',
                'title_ar' => 'حقائب السهرة والمناسبات',
                'title_en' => 'Evening & Gala',
                'description_ar' => 'كلاتشات وحقائب سهرة استثنائية مصممة بإكسسوارات ذهبية مصقولة لتتألقي في أمسياتكِ الراقية.',
                'description_en' => 'Exquisite clutches and mini bags engineered with polished gold hardware for nocturnal grandeur.',
                'cover_image_path' => 'seed/collections/evening-and-gala.webp',
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'everyday-elegance',
                'title_ar' => 'الأناقة اليومية',
                'title_en' => 'Everyday Elegance',
                'description_ar' => 'حقائب كتف وكروس بودي متعددة الاستخدامات صُممت لتمنحكِ الراحة والأناقة على مدار اليوم.',
                'description_en' => 'Versatile crossbody and shoulder bags designed for seamless day-to-night sophistication.',
                'cover_image_path' => 'seed/collections/everyday-elegance.webp',
                'is_featured' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'monochrome-noir',
                'title_ar' => 'مونوكروم نوار',
                'title_en' => 'Monochrome Noir',
                'description_ar' => 'جلود سوداء داكنة مع لمسات غير لامعة تمنحكِ حضوراً قوياً وأناقة لا تضاهى.',
                'description_en' => 'Deep obsidian leathers and dark matte accents for an uncompromisingly modern presence.',
                'cover_image_path' => 'seed/collections/monochrome-noir.webp',
                'is_featured' => false,
                'sort_order' => 4,
            ],
            [
                'slug' => 'the-petite-series',
                'title_ar' => 'سلسلة الحقائب الصغيرة',
                'title_en' => 'The Petite Series',
                'description_ar' => 'حقائب صغيرة الحجم بأشكال هندسية لافتة تضفي لمسة عصرية جذابة على إطلالتكِ.',
                'description_en' => 'Compact trapeze and vanity cases that make a grand sartorial statement in miniature form.',
                'cover_image_path' => 'seed/collections/the-petite-series.webp',
                'is_featured' => false,
                'sort_order' => 5,
            ],
            [
                'slug' => 'weekend-and-travel',
                'title_ar' => 'عطلة نهاية الأسبوع والسفر',
                'title_en' => 'Weekend & Travel',
                'description_ar' => 'حقائب سفر واسعة وفاخرة مصممة لترافقكِ في رحلاتكِ وعطلاتكِ بأعلى درجات الفخامة.',
                'description_en' => 'Spacious luxury holdalls and weekender totes tailored for refined getaways.',
                'cover_image_path' => 'seed/collections/weekend-and-travel.webp',
                'is_featured' => false,
                'sort_order' => 6,
            ],
        ];

        $collections = [];

        foreach ($items as $item) {
            $slug = $item['slug'];
            $collections[$slug] = Collection::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    ...$item,
                    'is_active' => true,
                    'seo_title_ar' => $item['title_ar'].' | غزال',
                    'seo_title_en' => $item['title_en'].' | Gazelle',
                    'meta_description_ar' => $item['description_ar'],
                    'meta_description_en' => $item['description_en'],
                ],
            );
        }

        return $collections;
    }

    /** @return array<string, Category> */
    private function seedProductCategories(): array
    {
        $items = [
            ['slug' => 'tote-bags', 'name_ar' => 'حقائب توت', 'name_en' => 'Tote Bags'],
            ['slug' => 'crossbody-bags', 'name_ar' => 'حقائب كروس بودي', 'name_en' => 'Crossbody Bags'],
            ['slug' => 'clutches-evening', 'name_ar' => 'حقائب سهرة وكلاتش', 'name_en' => 'Clutches & Evening'],
            ['slug' => 'satchels', 'name_ar' => 'حقائب ساتشيل', 'name_en' => 'Satchels'],
            ['slug' => 'shoulder-bags', 'name_ar' => 'حقائب كتف', 'name_en' => 'Shoulder Bags'],
            ['slug' => 'mini-bags', 'name_ar' => 'حقائب صغيرة وميني', 'name_en' => 'Mini Bags'],
            ['slug' => 'travel-duffles', 'name_ar' => 'حقائب سفر وويكند', 'name_en' => 'Travel & Duffles'],
        ];

        $categories = [];

        foreach ($items as $index => $item) {
            $categories[$item['slug']] = Category::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [...$item, 'is_active' => true, 'sort_order' => $index + 1],
            );
        }

        return $categories;
    }

    /**
     * @param  array<string, Collection>  $collections
     * @param  array<string, Category>  $categories
     */
    private function seedProducts(array $collections, array $categories): void
    {
        $products = [
            [
                'slug' => 'gazelle-monolith-structured-tote',
                'collection' => 'the-signature-collection',
                'category' => 'tote-bags',
                'title_ar' => 'حقيبة التوت الهيكلية مونوليث',
                'title_en' => 'The Monolith Structured Tote',
                'tagline_ar' => 'القطعة الأساسية الهندسية لخزانتكِ الفاخرة اليومية.',
                'tagline_en' => 'The architectural cornerstone of your daily luxury wardrobe.',
                'description_ar' => 'صُنعت من جلد العجل الإيطالي الطبيعي المختار بعناية، تجمع حقيبة مونوليث بين الانضباط الهندسي والسعة العملية الفائقة. تتميز بحواف مصقولة يدوياً، وقواعد معدنية واقية، وبطانة داخلية من الشمواه الفاخر مع جيوب مخصصة للأجهزة اللوحية والمقتنيات الثمينة.',
                'description_en' => 'Crafted from hand-selected Italian full-grain calfskin, the Monolith Structured Tote combines architectural discipline with generous utility. It features hand-painted edges, reinforced base studs, and a bespoke suede-lined interior with tablet and zip compartments.',
                'price' => 4850,
                'compare_at_price' => 5600,
                'width' => '36 cm',
                'height' => '28 cm',
                'depth' => '14 cm',
                'material_ar' => 'جلد عجل إيطالي طبيعي 100% مع بطانة داخلية من الشمواه الفاخر',
                'material_en' => '100% Full-Grain Italian Calfskin Leather with Microfiber Suede Lining',
                'hardware_ar' => 'إكسسوارات معدنية مطلية بالذهب عيار 24 بتقنية PVD المقاومة للخدش',
                'hardware_en' => '24k Gold-PVD Brushed Hardware',
                'closure_ar' => 'قفل مغناطيسي علوي مع سحاب أمان داخلي',
                'closure_en' => 'Magnetic Bridge Clasp with Internal Security Zip',
                'strap_ar' => 'مقبضان علويان بطول 14 سم مع حزام كتف قابل للفصل والتعديل',
                'strap_en' => 'Dual top handles with 14 cm drop and detachable shoulder strap',
                'care_ar' => 'تُنظف بقطعة قماش ناعمة وجافة. تُحفظ داخل كيس القماش المرفق من غزال بعيداً عن أشعة الشمس المباشرة.',
                'care_en' => 'Wipe with a soft dry cloth. Store in the provided Gazelle dust bag away from direct sunlight.',
                'is_featured' => true,
                'is_new' => true,
                'sort_order' => 1,
                'stock' => [6, 5, 3],
                'images' => ['monolith-01.webp', 'monolith-02.webp', 'monolith-03.webp'],
                'variants' => [
                    ['name_ar' => 'أسود ملكي نوار', 'name_en' => 'Obsidian Noir', 'color_ar' => 'أسود ملكي', 'color_en' => 'Obsidian Black', 'color_hex' => '#111111', 'sku' => 'GZL-MNT-01-BLK'],
                    ['name_ar' => 'توب دافئ', 'name_en' => 'Warm Taupe', 'color_ar' => 'توب دافئ', 'color_en' => 'Warm Taupe', 'color_hex' => '#998675', 'sku' => 'GZL-MNT-01-TPE'],
                    ['name_ar' => 'كراميل كونياك', 'name_en' => 'Caramel Cognac', 'color_ar' => 'كراميل', 'color_en' => 'Caramel', 'color_hex' => '#a76b39', 'sku' => 'GZL-MNT-01-CRM'],
                ],
            ],
            [
                'slug' => 'gazelle-aurelia-flap-crossbody',
                'collection' => 'everyday-elegance',
                'category' => 'crossbody-bags',
                'title_ar' => 'حقيبة أوريليا كروس بودي بالقلاب',
                'title_en' => 'Aurelia Flap Crossbody',
                'tagline_ar' => 'أناقة هادئة مع سلسلة ذهبية مخصصة ولمسة كلاسيكية خالدة.',
                'tagline_en' => 'Understated glamour suspended from a bespoke curb chain.',
                'description_ar' => 'تتميز حقيبة أوريليا بقلابها الأنيق وقفل شعار غزال المنقوش بدقة. صُممت لترافقكِ من إطلالة الصباح العملية إلى السهرات المسائية الراقية، مع فتحات داخلية للبطاقات وتصميم أكورديون عملي يحافظ على انسيابية شكلها.',
                'description_en' => 'The Aurelia Crossbody is defined by its clean front flap and subtle Gazelle emblem lock. It is perfect for casual days and intimate dinner dates, with internal card slots and a structured accordion silhouette.',
                'price' => 3650,
                'compare_at_price' => 4200,
                'width' => '22 cm',
                'height' => '15 cm',
                'depth' => '7 cm',
                'material_ar' => 'جلد بوكس فاخر نصف لامع بملمس حريري ناعم',
                'material_en' => 'Semi-Matte Smooth Box Leather',
                'hardware_ar' => 'إكسسوارات معدنية بلون الذهب الشامبين المصقول',
                'hardware_en' => 'Champagne Gold Polished Zinc Alloy',
                'closure_ar' => 'قفل دوران غزال المحفور بدقة',
                'closure_en' => 'Gazelle Turn-Lock Fastening',
                'strap_ar' => 'حزام جلدي مدمج بسلسلة قابلة للتعديل بطول يصل إلى 52 سم',
                'strap_en' => 'Adjustable leather-and-chain strap with 52 cm maximum drop',
                'care_ar' => 'تُرطب ببلسم الجلد الطبيعي المعتدل مرتين سنوياً للحفاظ على ليونتها.',
                'care_en' => 'Condition with premium neutral leather balm twice a year.',
                'is_featured' => true,
                'is_new' => true,
                'sort_order' => 2,
                'stock' => [8, 7, 5],
                'images' => ['aurelia-01.webp', 'aurelia-02.webp', 'aurelia-03.webp'],
                'variants' => [
                    ['name_ar' => 'كريمي عاجي', 'name_en' => 'Ivory Cream', 'color_ar' => 'كريمي عاجي', 'color_en' => 'Ivory Cream', 'color_hex' => '#f3ede2', 'sku' => 'GZL-ARL-02-IVR'],
                    ['name_ar' => 'أسود ليلي', 'name_en' => 'Midnight Black', 'color_ar' => 'أسود ليلي', 'color_en' => 'Midnight Black', 'color_hex' => '#111111', 'sku' => 'GZL-ARL-02-BLK'],
                    ['name_ar' => 'زمردي ملكي', 'name_en' => 'Forest Emerald', 'color_ar' => 'زمردي', 'color_en' => 'Emerald', 'color_hex' => '#1b3a2b', 'sku' => 'GZL-ARL-02-EMR'],
                ],
            ],
            [
                'slug' => 'gazelle-seraphina-gala-clutch',
                'collection' => 'evening-and-gala',
                'category' => 'clutches-evening',
                'title_ar' => 'كلاتش سيرافينا للمناسبات والسهرة',
                'title_en' => 'Seraphina Gala Minaudière',
                'tagline_ar' => 'تحفة فنية بمستوى المجوهرات لإطلالة سهرة تخطف الأنظار.',
                'tagline_en' => 'A jewelry-grade statement piece for evening opulence.',
                'description_ar' => 'تعتبر حقيبة سيرافينا للمناسبات تحفة متقنة تجمع بين النعومة والفخامة. مكسوة بجلد ناعم مع إطار معدني منحوت مستوحى من رشاقة الغزال، ومزودة بسلسلة داخلية أنيقة للتحويل بين حملها باليد أو على الكتف.',
                'description_en' => 'The Seraphina Gala Clutch is an exquisite study in luxury proportions. Encased in satin-finished leather with a sculptural metal frame, it includes a discreet drop-in chain for shoulder wear.',
                'price' => 3200,
                'compare_at_price' => 3800,
                'width' => '20 cm',
                'height' => '12 cm',
                'depth' => '5 cm',
                'material_ar' => 'جلد نابا ساتاني مع إطار معدني مصقول بلون الذهب الخالص',
                'material_en' => 'Satin Nappa Leather with Mirror-Polished Gold Frame',
                'hardware_ar' => 'إطار وقفل معدني ذهبي لامع ومقاوم للأكسدة',
                'hardware_en' => 'Polished Gold Metal Frame & Clasp',
                'closure_ar' => 'مشبك علوي منحوت على هيئة ظبي غزال',
                'closure_en' => 'Sculpted Gazelle Top Clasp',
                'strap_ar' => 'سلسلة رفيعة قابلة للإخفاء داخل الحقيبة',
                'strap_en' => 'Detachable fine jewelry curb chain',
                'care_ar' => 'تُحفظ بعيداً عن العطور المباشرة والأسطح الخشنة.',
                'care_en' => 'Keep away from perfumes and abrasive surfaces.',
                'is_featured' => true,
                'is_new' => false,
                'sort_order' => 3,
                'stock' => [3, 3, 3],
                'images' => ['seraphina-01.webp', 'seraphina-02.webp', 'seraphina-03.webp'],
                'variants' => [
                    ['name_ar' => 'شامبين لامع', 'name_en' => 'Champagne Lustre', 'color_ar' => 'شامبين ذهبي', 'color_en' => 'Champagne Gold', 'color_hex' => '#d4af37', 'sku' => 'GZL-SRP-03-GLD'],
                    ['name_ar' => 'أسود نوار', 'name_en' => 'Obsidian Noir', 'color_ar' => 'أسود ملكي', 'color_en' => 'Obsidian Black', 'color_hex' => '#111111', 'sku' => 'GZL-SRP-03-BLK'],
                    ['name_ar' => 'بورجوندي ملكي', 'name_en' => 'Royal Burgundy', 'color_ar' => 'بورجوندي', 'color_en' => 'Burgundy', 'color_hex' => '#54121d', 'sku' => 'GZL-SRP-03-BGD'],
                ],
            ],
            [
                'slug' => 'gazelle-noir-top-handle-satchel',
                'collection' => 'monochrome-noir',
                'category' => 'satchels',
                'title_ar' => 'حقيبة نوار بيد علوية كلاسيكية',
                'title_en' => 'Noir Top-Handle Satchel',
                'tagline_ar' => 'تصميم ملكي يجمع بين الحضور القوي والأناقة الراقية.',
                'tagline_en' => 'A majestic silhouette engineered for modern authority and style.',
                'description_ar' => 'تجسد حقيبة نوار الكلاسيكية معنى الهيبة والفخامة. بتصميمها شبه المنحرف، ومقبضها العلوي المخيط يدوياً، وجوانبها القابلة للتوسيع بمرونة، تنتقل معكِ بسلاسة من اجتماعات العمل الرفيعة إلى أرقى المناسبات.',
                'description_en' => 'The Noir Satchel stands as an emblem of enduring prestige. Its trapezoidal silhouette, hand-stitched handle, and expandable gussets transition effortlessly from boardrooms to galas.',
                'price' => 4400,
                'compare_at_price' => 5100,
                'width' => '30 cm',
                'height' => '22 cm',
                'depth' => '11 cm',
                'material_ar' => 'جلد توسكاني طبيعي محبب عالي المقاومة للخدوش',
                'material_en' => 'Pebbled Tuscan Grain Leather',
                'hardware_ar' => 'إكسسوارات معدنية داكنة مع لمسات ذهبية غير لامعة',
                'hardware_en' => 'Gunmetal Black & Matte Gold Accent',
                'closure_ar' => 'قلاب أمامي بمغناطيس مزدوج متين وسريع الإغلاق',
                'closure_en' => 'Front Flap with Dual Magnetic Snaps',
                'strap_ar' => 'مقبض علوي صلب ومريح مع حزام كتف كروس قابل للفصل',
                'strap_en' => 'Sculpted rigid top handle and detachable crossbody strap',
                'care_ar' => 'تُحفظ في وضع مستقيم مع حشوة ورق لضمان الحفاظ على هيكلها الهندسي.',
                'care_en' => 'Store upright with tissue stuffing to maintain structural integrity.',
                'is_featured' => true,
                'is_new' => false,
                'sort_order' => 4,
                'stock' => [6, 5],
                'images' => ['noir-satchel-01.webp', 'noir-satchel-02.webp', 'noir-satchel-03.webp'],
                'variants' => [
                    ['name_ar' => 'أسود فحمي نوار', 'name_en' => 'Pitch Noir', 'color_ar' => 'أسود فحمي', 'color_en' => 'Pitch Black', 'color_hex' => '#0c0c0c', 'sku' => 'GZL-NIR-04-BLK'],
                    ['name_ar' => 'جريج رمادي دافئ', 'name_en' => 'Greige Ash', 'color_ar' => 'جريج', 'color_en' => 'Greige', 'color_hex' => '#b5aba1', 'sku' => 'GZL-NIR-04-GRG'],
                ],
            ],
            [
                'slug' => 'gazelle-luna-crescent-shoulder-bag',
                'collection' => 'the-signature-collection',
                'category' => 'shoulder-bags',
                'title_ar' => 'حقيبة لونا الهلالية للكتف',
                'title_en' => 'Luna Crescent Shoulder Bag',
                'tagline_ar' => 'انحناءات انسيابية تلتقي بالبساطة العصرية لإطلالة فريدة.',
                'tagline_en' => 'Sensual curves meet contemporary minimalist tailoring.',
                'description_ar' => 'مستوحاة من أقواس الهلال الساحرة، تستقر حقيبة لونا برقة تحت الذراع بفضل انحنائها الانسيابي. مصنوعة من جلد العجل فائق النعومة الذي يمنحكِ راحة تامة ومظهراً مواكباً لأحدث صيحات الموضة.',
                'description_en' => 'Taking cues from celestial arcs, the Luna Shoulder Bag nestles comfortably under the arm with a seamless curved silhouette. Its butter-soft calfskin drapes gently without losing its sculptural foundation.',
                'price' => 3950,
                'compare_at_price' => 4600,
                'width' => '28 cm',
                'height' => '17 cm',
                'depth' => '8 cm',
                'material_ar' => 'جلد طبيعي مدبوغ فائق النعومة بملمس مخملي',
                'material_en' => 'Ultra-Soft Glove Tanned Leather',
                'hardware_ar' => 'إكسسوارات ذهبية ساتانية هادئة',
                'hardware_en' => 'Subtle Satin Gold Hardware',
                'closure_ar' => 'سحاب علوي مخفي بانسيابية تامة',
                'closure_en' => 'Concealed Top Zip Closure',
                'strap_ar' => 'حزام كتف عريض ومريح لتوزيع الوزن بتوازن',
                'strap_en' => 'Ergonomic wide shoulder strap',
                'care_ar' => 'تُحمى من المياه الغزيرة وتُرش برذاذ حماية الجلد عند الحاجة.',
                'care_en' => 'Protect from heavy rain; treat with water-resistant leather spray.',
                'is_featured' => true,
                'is_new' => true,
                'sort_order' => 5,
                'stock' => [6, 5, 5],
                'images' => ['luna-01.webp', 'luna-02.webp', 'luna-03.webp'],
                'variants' => [
                    ['name_ar' => 'رملي صحراوي', 'name_en' => 'Desert Sand', 'color_ar' => 'رملي', 'color_en' => 'Desert Sand', 'color_hex' => '#e2d7c5', 'sku' => 'GZL-LNA-05-SND'],
                    ['name_ar' => 'زيتي هادئ', 'name_en' => 'Muted Olive', 'color_ar' => 'زيتي', 'color_en' => 'Olive', 'color_hex' => '#5b6348', 'sku' => 'GZL-LNA-05-OLV'],
                    ['name_ar' => 'أسود نوار', 'name_en' => 'Noir Black', 'color_ar' => 'أسود نوار', 'color_en' => 'Noir Black', 'color_hex' => '#151515', 'sku' => 'GZL-LNA-05-BLK'],
                ],
            ],
            [
                'slug' => 'gazelle-verona-mini-trapeze',
                'collection' => 'the-petite-series',
                'category' => 'mini-bags',
                'title_ar' => 'حقيبة فيرونا ميني ترابيز',
                'title_en' => 'Verona Mini Trapeze Bag',
                'tagline_ar' => 'حجم صغير مدروس، وأناقة استثنائية تلفت الأنظار.',
                'tagline_en' => 'Petite scale, maximum sartorial impact.',
                'description_ar' => 'تجسد حقيبة فيرونا ميني روح الفخامة المصغرة العصرية. تتميز بجوانب هندسية مميزة ومقبض علوي دائري جذاب وحزام كتف طويل قابل للفصل يمنحكِ حرية ارتدائها بعدة أساليب راقية.',
                'description_en' => 'The Verona Mini encapsulates modern miniature luxury with flared architectural gussets, an exaggerated circular handle, and a detachable long strap for versatile styling.',
                'price' => 3450,
                'compare_at_price' => 3990,
                'width' => '19 cm',
                'height' => '14 cm',
                'depth' => '8 cm',
                'material_ar' => 'جلد طبيعي منقوش بنمط جلد التمساح الفاخر',
                'material_en' => 'Embossed Croc Leather',
                'hardware_ar' => 'إكسسوارات ذهبية مصقولة بعناية',
                'hardware_en' => 'Polished Gold Hardware',
                'closure_ar' => 'مشبك مغناطيسي مع سحاب أمان علوي',
                'closure_en' => 'Magnetic Snap with Zip Top',
                'strap_ar' => 'مقبض علوي دائري مع حزام كتف نحيف وأنيق',
                'strap_en' => 'Round top handle and slim crossbody strap',
                'care_ar' => 'تُنظف دورياً بقطعة قماش ناعمة وجافة للحفاظ على لمعان الجلد.',
                'care_en' => 'Use a clean soft dry cloth for regular maintenance.',
                'is_featured' => true,
                'is_new' => false,
                'sort_order' => 6,
                'stock' => [3, 3, 2],
                'images' => ['verona-01.webp', 'verona-02.webp', 'verona-03.webp'],
                'variants' => [
                    ['name_ar' => 'بوردو دافئ', 'name_en' => 'Rich Bordeaux', 'color_ar' => 'بوردو', 'color_en' => 'Bordeaux', 'color_hex' => '#4a1220', 'sku' => 'GZL-VRN-06-BRD'],
                    ['name_ar' => 'كريمي رخامي', 'name_en' => 'Alabaster Cream', 'color_ar' => 'كريمي', 'color_en' => 'Cream', 'color_hex' => '#f0ead6', 'sku' => 'GZL-VRN-06-CRM'],
                    ['name_ar' => 'أسود نوار', 'name_en' => 'Noir Black', 'color_ar' => 'أسود نوار', 'color_en' => 'Noir Black', 'color_hex' => '#111111', 'sku' => 'GZL-VRN-06-BLK'],
                ],
            ],
            [
                'slug' => 'gazelle-celeste-slouchy-hobo',
                'collection' => 'everyday-elegance',
                'category' => 'shoulder-bags',
                'title_ar' => 'حقيبة سيليست هوبو العصرية',
                'title_en' => 'Celeste Slouchy Hobo Bag',
                'tagline_ar' => 'تصميم انسيابي مريح يعكس قمة الفخامة العفوية.',
                'tagline_en' => 'Relaxed fluid silhouette with uncompromising luxury appeal.',
                'description_ar' => 'تجسد حقيبة سيليست هوبو الأناقة العصرية غير المتكلفة. تتميز بتصميم واسع مريح، وحزام كتف مبطن، وجيوب تنظيمية متعددة لحمل كافة مستلزماتكِ اليومية بأناقة بالغة.',
                'description_en' => 'The Celeste Hobo embodies effortless modern chic with a generously proportioned draped silhouette, a soft shoulder strap, and organizational pockets for daily essentials.',
                'price' => 4250,
                'compare_at_price' => 4800,
                'width' => '34 cm',
                'height' => '26 cm',
                'depth' => '12 cm',
                'material_ar' => 'جلد نابا طبيعي محبب فائق الليونة',
                'material_en' => 'Grained Nappa Leather',
                'hardware_ar' => 'إكسسوارات ذهبية هادئة بلمعة غير براقة',
                'hardware_en' => 'Brushed Muted Gold',
                'closure_ar' => 'شريط مركزي بمغناطيس قوي وسهل الفتح',
                'closure_en' => 'Magnetic Central Tab',
                'strap_ar' => 'حزام كتف متصل ومبطن لنعومة فائقة عند الارتداء',
                'strap_en' => 'Integrated padded shoulder strap',
                'care_ar' => 'تُحفظ بعيداً عن الأقمشة الخشنة ومصادر الحرارة الشديدة.',
                'care_en' => 'Keep away from abrasive fabrics and intense heat.',
                'is_featured' => false,
                'is_new' => false,
                'sort_order' => 7,
                'stock' => [6, 6],
                'images' => ['celeste-01.webp', 'celeste-02.webp'],
                'variants' => [
                    ['name_ar' => 'جملي ملكي', 'name_en' => 'Royal Camel', 'color_ar' => 'جملي', 'color_en' => 'Camel', 'color_hex' => '#c19a6b', 'sku' => 'GZL-CLS-07-CML'],
                    ['name_ar' => 'أسود عقيقي', 'name_en' => 'Noir Onyx', 'color_ar' => 'أسود', 'color_en' => 'Black', 'color_hex' => '#121212', 'sku' => 'GZL-CLS-07-BLK'],
                ],
            ],
            [
                'slug' => 'gazelle-voyage-weekend-holdall',
                'collection' => 'weekend-and-travel',
                'category' => 'travel-duffles',
                'title_ar' => 'حقيبة فوياج للسفر وعطلة نهاية الأسبوع',
                'title_en' => 'Voyage Weekend Leather Holdall',
                'tagline_ar' => 'الرفيقة المثالية لرحلات نهاية الأسبوع والعطلات الفاخرة.',
                'tagline_en' => 'The pinnacle companion for bespoke weekend escapes.',
                'description_ar' => 'صُممت حقيبة فوياج للمسافرة المميزة، وتتميز بأحزمة تثبيت مقواة، وحجرة منفصلة للأحذية، وسحابات مزدوجة شديدة التحمل مكسوة بجلد طبيعي محبب فائق الفخامة.',
                'description_en' => 'Engineered for the jetsetter, the Voyage Weekend Holdall features reinforced luggage straps, a dedicated shoe compartment, and heavy-duty dual zippers enclosed in rich pebbled full-grain leather.',
                'price' => 6200,
                'compare_at_price' => 7000,
                'width' => '50 cm',
                'height' => '32 cm',
                'depth' => '22 cm',
                'material_ar' => 'جلد طبيعي توسكاني ثقيل فائق المتانة والصلابة',
                'material_en' => 'Heavyweight Tuscan Full-Grain Bull Leather',
                'hardware_ar' => 'إكسسوارات نحاسية عتيقة عالية المتانة',
                'hardware_en' => 'Heavy-Duty Antiqued Brass',
                'closure_ar' => 'سحاب ذهبي مزدوج الاتجاه قابل للقفل',
                'closure_en' => 'Two-Way Lockable Gold Zippers',
                'strap_ar' => 'مقابض جلدية ملفوفة مع حزام كتف عريض قابل للتعديل',
                'strap_en' => 'Rolled leather carry handles and wide webbed shoulder strap',
                'care_ar' => 'تُرطب بشمع الجلد الطبيعي قبل الرحلات الطويلة.',
                'care_en' => 'Condition with natural leather wax before extended travel.',
                'is_featured' => false,
                'is_new' => true,
                'sort_order' => 8,
                'stock' => [3, 3],
                'images' => ['voyage-01.webp', 'voyage-02.webp'],
                'variants' => [
                    ['name_ar' => 'كونياك كلاسيكي', 'name_en' => 'Heritage Cognac', 'color_ar' => 'كونياك', 'color_en' => 'Cognac', 'color_hex' => '#8b4513', 'sku' => 'GZL-VYG-08-CGN'],
                    ['name_ar' => 'أسود كربوني', 'name_en' => 'Noir Night', 'color_ar' => 'أسود', 'color_en' => 'Black', 'color_hex' => '#141414', 'sku' => 'GZL-VYG-08-BLK'],
                ],
            ],
        ];

        foreach ($products as $item) {
            $collection = $collections[$item['collection']];
            $category = $categories[$item['category']];
            $product = Product::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'collection_id' => $collection->id,
                    'category_id' => $category->id,
                    'title_ar' => $item['title_ar'],
                    'title_en' => $item['title_en'],
                    'tagline_ar' => $item['tagline_ar'],
                    'tagline_en' => $item['tagline_en'],
                    'description_ar' => $item['description_ar'],
                    'description_en' => $item['description_en'],
                    'price' => $item['price'],
                    'compare_at_price' => $item['compare_at_price'],
                    'currency' => 'EGP',
                    'width' => $item['width'],
                    'height' => $item['height'],
                    'depth' => $item['depth'],
                    'material_ar' => $item['material_ar'],
                    'material_en' => $item['material_en'],
                    'hardware_ar' => $item['hardware_ar'],
                    'hardware_en' => $item['hardware_en'],
                    'closure_ar' => $item['closure_ar'],
                    'closure_en' => $item['closure_en'],
                    'strap_ar' => $item['strap_ar'],
                    'strap_en' => $item['strap_en'],
                    'care_ar' => $item['care_ar'],
                    'care_en' => $item['care_en'],
                    'seo_title_ar' => $item['title_ar'].' | غزال',
                    'seo_title_en' => $item['title_en'].' | Gazelle',
                    'meta_description_ar' => $item['tagline_ar'],
                    'meta_description_en' => $item['tagline_en'],
                    'is_featured' => $item['is_featured'],
                    'is_new' => $item['is_new'],
                    'is_active' => true,
                    'sort_order' => $item['sort_order'],
                ],
            );

            foreach ($item['images'] as $index => $filename) {
                ProductImage::query()->updateOrCreate(
                    ['product_id' => $product->id, 'sort_order' => $index + 1],
                    [
                        'image_path' => 'seed/products/'.$filename,
                        'alt_ar' => $item['title_ar'],
                        'alt_en' => $item['title_en'],
                        'is_featured' => $index === 0,
                    ],
                );
            }

            foreach ($item['variants'] as $index => $variant) {
                ProductVariant::query()->updateOrCreate(
                    ['sku' => $variant['sku']],
                    [
                        ...$variant,
                        'product_id' => $product->id,
                        'stock' => $item['stock'][$index],
                        'is_active' => $index === 0,
                        'image_path' => null,
                        'image_paths' => ['seed/products/'.$item['images'][min($index, count($item['images']) - 1)]],
                    ],
                );
            }
        }
    }
}
