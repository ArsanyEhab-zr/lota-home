<?php

namespace Database\Seeders;

use App\Models\PageSeo;
use App\Models\SitePolicy;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use App\Models\User;
use App\Support\DeliveryCities;
use App\Support\PolicyContentDefaults;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class LotaHomeSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $this->seedAdministrator();
            $this->seedSiteSettings();
            $this->seedSocialLinks();
            $this->seedPageSeo();
            $this->seedSitePolicies();

        });
    }

    private function seedAdministrator(): void
    {
        $admins = [
            [
                'email' => 'admin2@host.com',
                'name' => 'Lota Home Admin',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
            [
                'email' => 'admin@host.com',
                'name' => 'Lota Home Administrator',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
            [
                'email' => 'admin@gmail.com',
                'name' => 'Lota Home Manager',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,
            ],
        ];

        foreach ($admins as $admin) {
            User::query()->updateOrCreate(
                ['email' => $admin['email']],
                $admin,
            );
        }
    }

    private function seedSiteSettings(): void
    {
        $settings = SiteSetting::query()->firstOrNew();

        $settings->fill([
            'brand_name_ar' => 'لؤطة هوم',
            'brand_name_en' => 'Lota Home',
            'logo_path' => 'logo.png',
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
                'products' => 'المنتجات',
                'about' => 'عن لؤطة هوم',
                'contact' => 'تواصل معنا',
                'orders' => 'طلباتي',
            ],
            'navigation_en' => [
                'home' => 'Home',
                'products' => 'Products',
                'about' => 'About Lota Home',
                'contact' => 'Contact us',
                'orders' => 'My orders',
            ],
            'hero_ar' => [
                'tag' => 'أدوات وتجهيزات منزلية راقية',
                'title' => 'كل ما يحتاجه بيتك بلمسة عصرية',
                'subtitle' => 'اكتشف تشكيلة لؤطة هوم من أجهزة المطبخ الذكية، مستلزمات الضيافة، وديكورات المنزل الفاخرة.',
                'primaryCtaLabel' => 'تسوق المنتجات',
                'primaryCtaUrl' => '/products',
                'secondaryCtaLabel' => 'عن لؤطة هوم',
                'secondaryCtaUrl' => '/about',
                'floatingLabel' => 'تشكيلة 2026 الحصرية',
                'badges' => [
                    ['text' => 'جودة معتمدة وضمان'],
                    ['text' => 'أفضل قيمة مقابل سعر'],
                    ['text' => 'توصيل سريع لباب المنزل'],
                ],
            ],
            'hero_en' => [
                'tag' => 'Premium Homeware & Appliances',
                'title' => 'Everything your home deserves',
                'subtitle' => 'Discover Lota Home curated appliances, tableware, and modern decor crafted for cozy living.',
                'primaryCtaLabel' => 'Shop products',
                'primaryCtaUrl' => '/products',
                'secondaryCtaLabel' => 'About Lota Home',
                'secondaryCtaUrl' => '/about',
                'floatingLabel' => 'New for 2026',
                'badges' => [
                    ['text' => 'Guaranteed quality'],
                    ['text' => 'Best value for home'],
                    ['text' => 'Fast nationwide delivery'],
                ],
            ],
            'hero_image_path' => 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1600&auto=format&fit=crop',
            'about_home_ar' => [
                'tag' => 'عن لؤطة هوم',
                'title' => 'لمنزلك | لهديتك | لذوقك',
                'p1' => 'في لؤطة هوم نقدم لك تشكيلة متكاملة من أجهزة المطبخ والأدوات المنزلية والديكور التي تجمع بين العملية والأناقة.',
                'p2' => 'نحرص على انتقاء المنتجات التي تمنح منزلك دفئاً وتسهل مهامك اليومية بأعلى معايير الجودة والراحة.',
                'missionTitle' => 'رسالتنا',
                'missionDescription' => 'توفير منتجات منزلية عصرية موثوقة تلبي احتياجات كل بيت بأسعار مناسبة.',
                'visionTitle' => 'رؤيتنا',
                'visionDescription' => 'أن نكون الوجهة الأولى والمفضلة لتجهيزات ومستلزمات البيت العصري في مصر.',
            ],
            'about_home_en' => [
                'tag' => 'About Lota Home',
                'title' => 'For your home, your gift, your style',
                'p1' => 'At Lota Home, we offer a comprehensive selection of modern kitchen appliances, homeware, and decor balancing utility with aesthetics.',
                'p2' => 'We curate products that bring comfort and warmth to your home with dependable everyday quality.',
                'missionTitle' => 'Our mission',
                'missionDescription' => 'Providing reliable, modern home solutions that elevate daily living at accessible prices.',
                'visionTitle' => 'Our vision',
                'visionDescription' => 'To be the premier trusted homeware and appliances destination in Egypt.',
            ],
            'about_home_primary_image_path' => 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop',
            'about_home_secondary_image_path' => 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop',
            'about_page_ar' => [
                'tag' => 'حكاية لؤطة هوم',
                'title' => 'تجهيزات بيتية تلبي كل الأذواق',
                'intro' => 'انطلقت لؤطة هوم من شغف بتوفير أدوات منزلية عملية تضفي لمسة من البهجة والراحة على كل ركن في منزلك.',
                'story' => 'نختار منتجاتنا بدقة متناهية من خامات عالية الجودة، من أواني الطهي إلى أجهزة المطبخ الذكية وأطقم الضيافة الفاخرة.',
                'pillars' => [
                    [
                        'icon' => 'craft',
                        'title' => 'جودة مضمونة',
                        'description' => 'خامات مختارة بعناية واختبارات جودة لضمان أداء يدوم طويلاً.',
                    ],
                    [
                        'icon' => 'quality',
                        'title' => 'تنوع وعصرية',
                        'description' => 'تصاميم مواكبة لأحدث صيحات الديكور والمطابخ العصرية.',
                    ],
                    [
                        'icon' => 'care',
                        'title' => 'خدمة ممتازة',
                        'description' => 'دعم متواصل وتغليف آمن ليصلك طلبك بأفضل حالة.',
                    ],
                ],
            ],
            'about_page_en' => [
                'tag' => 'The Lota Home Story',
                'title' => 'Homeware designed for modern living',
                'intro' => 'Lota Home began with a passion for delivering practical, joyful, and dependable homeware for every household.',
                'story' => 'We curate top-tier appliances, cookware, and decorative accessories that stand the test of time.',
                'pillars' => [
                    [
                        'icon' => 'craft',
                        'title' => 'Certified Quality',
                        'description' => 'Tested appliances and materials ensuring durable daily performance.',
                    ],
                    [
                        'icon' => 'quality',
                        'title' => 'Contemporary Variety',
                        'description' => 'Modern aesthetics suited for every contemporary home and kitchen.',
                    ],
                    [
                        'icon' => 'care',
                        'title' => 'Dedicated Care',
                        'description' => 'Secure packaging and attentive customer support from order to delivery.',
                    ],
                ],
            ],
            'about_page_image_path' => 'https://images.unsplash.com/photo-1556912178-8f4c34277fa6?q=80&w=1600&auto=format&fit=crop',
            'contact_ar' => [
                'tag' => 'نحن هنا لخدمتك',
                'title' => 'تواصل مع فريق لؤطة هوم',
                'subtitle' => 'يسعدنا الرد على استفساراتكم بخصوص المنتجات، الطلبات، أو اختيارات التجهيزات المنزلية.',
                'infoTitle' => 'خدمة عملاء لؤطة هوم',
                'hours' => 'يومياً من 10 صباحاً حتى 10 مساءً.',
                'whatsappButtonLabel' => 'تحدث معنا عبر واتساب',
            ],
            'contact_en' => [
                'tag' => 'We are here to help',
                'title' => 'Speak with the Lota Home team',
                'subtitle' => 'We would love to help you with product recommendations, order tracking, and appliance advice.',
                'infoTitle' => 'Lota Home customer care',
                'hours' => 'Daily from 10:00 AM to 10:00 PM.',
                'whatsappButtonLabel' => 'Chat with us on WhatsApp',
            ],
            'footer_ar' => [
                'description' => 'لؤطة هوم - أدوات منزلية وتوريدات | لمنزلك | لهديتك | لذوقك.',
                'copyright' => '© 2026 لؤطة هوم. جميع الحقوق محفوظة.',
                'madeBy' => 'صُنع بحب في مصر',
                'creditUrl' => null,
                'trustItems' => [
                    ['icon' => 'shield', 'title' => 'دفع آمن', 'description' => 'طرق دفع موثوقة ونقداً عند الاستلام'],
                    ['icon' => 'truck', 'title' => 'توصيل سريع', 'description' => 'شحن آمن لجميع محافظات مصر'],
                    ['icon' => 'exchange', 'title' => 'ضمان واستبدال', 'description' => 'دعم متكامل وضمان على الأجهزة'],
                ],
            ],
            'footer_en' => [
                'description' => 'Lota Home - Homeware & Appliances | For your home | For your gift | For your style.',
                'copyright' => '© 2026 Lota Home. All rights reserved.',
                'madeBy' => 'Crafted with care in Egypt',
                'creditUrl' => null,
                'trustItems' => [
                    ['icon' => 'shield', 'title' => 'Secure Checkout', 'description' => 'Trusted payment options & Cash on Delivery'],
                    ['icon' => 'truck', 'title' => 'Fast Delivery', 'description' => 'Safe nationwide shipping across Egypt'],
                    ['icon' => 'exchange', 'title' => 'Warranty & Exchange', 'description' => 'Dedicated support and product warranty'],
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
                'url' => 'https://www.instagram.com/lotahome',
                'is_active' => true,
                'sort_order' => 2,
            ],
        );
    }

    private function seedPageSeo(): void
    {
        $pages = [
            'home' => [
                'title_ar' => 'لؤطة هوم | أدوات وتجهيزات منزلية عصرية',
                'title_en' => 'Lota Home | Modern Homeware & Appliances',
                'description_ar' => 'اكتشف أفضل أجهزة المطبخ وأدوات المائدة ومستلزمات الديكور العصري لمنزلك من لؤطة هوم.',
                'description_en' => 'Discover top-quality kitchen appliances, tableware, and modern home decor for your living space.',
            ],
            'about' => [
                'title_ar' => 'عن لؤطة هوم | لمنزلك ولهديتك ولذوقك',
                'title_en' => 'About Lota Home | Your Modern Home Destination',
                'description_ar' => 'تعرّف على قصة لؤطة هوم ورؤيتنا في تقديم أفضل الأدوات والتجهيزات المنزلية بجودة مضمونة.',
                'description_en' => 'Learn about Lota Home and our commitment to dependable homeware and kitchen innovations.',
            ],
            'contact' => [
                'title_ar' => 'تواصل معنا | لؤطة هوم',
                'title_en' => 'Contact Us | Lota Home',
                'description_ar' => 'تواصل مع فريق خدمة عملاء لؤطة هوم لأي استفسارات أو طلبات خاصة.',
                'description_en' => 'Reach out to the Lota Home customer care team for orders and inquiries.',
            ],
            'products' => [
                'title_ar' => 'منتجات لؤطة هوم | أدوات وأجهزة منزلية',
                'title_en' => 'Lota Home Products | Appliances & Homeware',
                'description_ar' => 'تسوّق تشكيلة واسعة من أجهزة المطبخ، أواني الطهي، أطقم الضيافة، ومستلزمات المنزل.',
                'description_en' => 'Shop our range of appliances, cookware, tableware, and home decor.',
            ],
            'checkout' => [
                'title_ar' => 'إتمام الطلب | لؤطة هوم',
                'title_en' => 'Checkout | Lota Home',
                'description_ar' => 'أكمل طلبك من لؤطة هوم بخطوات بسيطة ودفع آمن حتى باب المنزل.',
                'description_en' => 'Complete your Lota Home order with simple and secure checkout.',
            ],
            'privacy-policy' => [
                'title_ar' => 'سياسة الخصوصية | لؤطة هوم',
                'title_en' => 'Privacy Policy | Lota Home',
                'description_ar' => 'تعرّف على سياسة خصوصية لؤطة هوم وكيف نحمي بياناتك الشخصية عند التسوق معنا.',
                'description_en' => 'Learn how Lota Home collects, uses, and protects your personal information when you shop with us.',
            ],
            'delivery-shipping-policy' => [
                'title_ar' => 'سياسة الشحن والتوصيل | لؤطة هوم',
                'title_en' => 'Delivery & Shipping Policy | Lota Home',
                'description_ar' => 'اطّلع على سياسة الشحن والتوصيل في لؤطة هوم ومواعيد التوصيل لكافة محافظات مصر.',
                'description_en' => 'Review Lota Home delivery and shipping details, including delivery times and fees across Egypt.',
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
}
