<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use RuntimeException;

class LotaRealDataSeeder extends Seeder
{
    private const CATEGORIES = [
        'kitchen-appliances' => ['أجهزة المطبخ الذكية', 'Kitchen Appliances'],
        'tableware-dining' => ['أدوات المائدة والضيافة', 'Tableware & Dining'],
        'cookware' => ['أواني الطهي والخبز', 'Cookware & Bakeware'],
        'home-decor' => ['ديكورات ومستلزمات', 'Decor & Home Accessories'],
        'home-organization' => ['تنظيم المنزل والعناية به', 'Home Organization & Care'],
    ];

    // Curated sample catalog with estimated EGP prices. Images are assigned by sorted
    // filename, not visual identity; verify the pairings before publishing the catalog.
    private const PRODUCTS = [
        ['crystal-glasses', 'tableware-dining', 'طقم كاسات كريستال فاخر', 'لمسة راقية على مائدتك لاستقبال ضيوفك وتقديم مشروباتك المفضلة.', 850, 20],
        ['granite-cookware', 'cookware', 'طقم حلل جرانيت للمطبخ العصري', 'جهزي أشهى الوجبات مع طقم طهي يكمّل احتياجات مطبخك اليومية.', 3200, 10],
        ['modern-wall-decor', 'home-decor', 'ديكور حائط مودرن', 'امنحي ركنك المفضل شخصية مميزة ولمسة جمالية تنسجم مع منزلك.', 650, 20],
        ['espresso-machine', 'kitchen-appliances', 'ماكينة قهوة إسبريسو لركن الضيافة', 'اجعلي لحظة القهوة طقساً مميزاً في بداية يومك ومع ضيوفك.', 4500, 10],
        ['gold-cutlery', 'tableware-dining', 'طقم ملاعق ذهبي لضيافة راقية', 'تفاصيل أنيقة تضيف لمسة احتفالية إلى مائدة العائلة والمناسبات.', 750, 30],
        ['serving-tray', 'tableware-dining', 'صينية تقديم أنيقة', 'قدمي المشروبات والحلويات بأسلوب مرتب يليق بضيوفك.', 450, 50],
        ['ceramic-vase', 'home-decor', 'فازة سيراميك بلمسة عصرية', 'أكملي تنسيق الزهور وزيني طاولة الضيافة بتفصيلة محببة.', 550, 20],
        ['air-fryer', 'kitchen-appliances', 'قلاية هوائية للمطبخ العصري', 'رفيقة عملية لتنويع وجباتك وتحضير وصفاتك المفضلة في المنزل.', 3500, 10],
        ['dinner-set', 'tableware-dining', 'طقم أطباق سفرة أنيق', 'نسقي مائدة متكاملة تجمع العائلة حول وجباتك المفضلة.', 1800, 20],
        ['kitchen-organizer', 'home-organization', 'منظم مطبخ لترتيب أنيق', 'اجمعي أدواتك اليومية في مكان مرتب يسهل الوصول إليه.', 350, 50],
        ['electric-kettle', 'kitchen-appliances', 'غلاية مياه لركن المشروبات', 'أكملي تجهيز ركن الشاي والقهوة لراحة أكبر في يومك.', 750, 20],
        ['baking-trays', 'cookware', 'طقم صواني فرن للمخبوزات', 'حضري وصفات الفرن والحلويات المنزلية وقدميها بكل حب.', 950, 20],
    ];

    public function run(): void
    {
        $directory = public_path('storage/products/images');
        if (! File::isDirectory($directory)) {
            throw new RuntimeException('Product image directory is missing: '.$directory);
        }

        $files = collect(File::files($directory))
            ->map(fn ($file): string => $file->getFilename())
            ->filter(fn (string $name): bool => preg_match('/^IMG-.*\.jpe?g$/i', $name) === 1)
            ->sort(SORT_NATURAL | SORT_FLAG_CASE)->values();

        if ($files->isEmpty()) {
            throw new RuntimeException('No IMG-*.jpg/jpeg images found in '.$directory);
        }

        if ($files->count() < count(self::PRODUCTS)) {
            $this->command?->warn('Fewer images than catalog entries; products without images will be skipped.');
        } elseif ($files->count() > count(self::PRODUCTS)) {
            $this->command?->warn('Extra images will remain untouched; only one image per catalog entry is assigned.');
        }

        // Suppress upload conversion/deletion hooks: original images must remain untouched.
        Model::withoutEvents(function () use ($files): void {
            DB::transaction(function () use ($files): void {
                $categories = [];
                foreach (self::CATEGORIES as $slug => [$arabic, $english]) {
                    $categories[$slug] = Category::query()->updateOrCreate(['slug' => $slug], [
                        'name_ar' => $arabic,
                        'name_en' => $english,
                        'is_active' => true,
                        'sort_order' => count($categories) + 1,
                    ]);
                }

                foreach (self::PRODUCTS as $index => [$identity, $category, $title, $description, $price, $stock]) {
                    if (! isset($files[$index])) {
                        break;
                    }

                    $path = 'products/images/'.$files[$index];
                    $product = Product::query()->updateOrCreate(['slug' => 'lota-real-'.$identity], [
                        'category_id' => $categories[$category]->id,
                        'title_ar' => $title,
                        'tagline_ar' => $description,
                        'description_ar' => $description,
                        'price' => $price,
                        'currency' => 'EGP',
                        'is_active' => true,
                        'is_new' => true,
                        'sort_order' => min($index + 1, 65535),
                    ]);

                    $product->images()->updateOrCreate(['sort_order' => 1], [
                        'image_path' => $path,
                        'alt_ar' => $title,
                        'is_featured' => true,
                        'sort_order' => 1,
                    ]);

                    // Preserve live inventory on subsequent runs; initialize stock only once.
                    $variant = $product->variants()->firstOrNew(['sku' => 'LTA-REAL-'.$identity], [
                        'name_ar' => 'المنتج الأساسي',
                        'is_active' => true,
                        'image_path' => $path,
                        'image_paths' => [$path],
                        'sort_order' => 1,
                    ]);

                    $variant->fill([
                        'is_active' => true,
                        'image_path' => $path,
                        'image_paths' => [$path],
                    ]);
                    if (! $variant->exists) {
                        $variant->stock = $stock;
                    }
                    $variant->save();
                }
            });
        });
    }
}
