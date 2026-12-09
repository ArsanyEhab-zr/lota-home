<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the category seeds.
     */
    public function run(): void
    {
        $categories = [
            ['slug' => 'kitchen-appliances', 'name_ar' => 'أجهزة المطبخ', 'name_en' => 'Kitchen Appliances'],
            ['slug' => 'home-decor', 'name_ar' => 'ديكور المنزل', 'name_en' => 'Home Decor'],
            ['slug' => 'tableware-dining', 'name_ar' => 'أدوات المائدة والضيافة', 'name_en' => 'Tableware & Dining'],
            ['slug' => 'coffee-makers', 'name_ar' => 'ماكينات ومستلزمات القهوة', 'name_en' => 'Coffee & Espresso'],
            ['slug' => 'cookware', 'name_ar' => 'أواني الطهي والخبز', 'name_en' => 'Cookware & Bakeware'],
            ['slug' => 'small-appliances', 'name_ar' => 'أجهزة منزلية صغيرة', 'name_en' => 'Small Appliances'],
            ['slug' => 'drinkware', 'name_ar' => 'كاسات وأطقم تقديم', 'name_en' => 'Drinkware & Glassware'],
        ];

        foreach ($categories as $index => $item) {
            Category::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    ...$item,
                    'is_active' => true,
                    'sort_order' => $index + 1,
                ]
            );
        }
    }
}

