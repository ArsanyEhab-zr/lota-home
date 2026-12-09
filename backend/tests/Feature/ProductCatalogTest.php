<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ProductCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_schema_and_api_use_categories_only(): void
    {
        $this->assertFalse(Schema::hasTable('collections'));
        $this->assertFalse(Schema::hasColumn('products', 'collection_id'));

        $category = Category::query()->create([
            'slug' => 'cookware', 'name_ar' => 'أواني الطهي', 'name_en' => 'Cookware',
        ]);
        $product = Product::query()->create([
            'slug' => 'cooking-pot', 'title_en' => 'Cooking pot', 'price' => 500,
            'category_id' => $category->id,
        ]);
        $related = Product::query()->create([
            'slug' => 'frying-pan', 'title_en' => 'Frying pan', 'price' => 400,
            'category_id' => $category->id,
        ]);
        Product::query()->create(['slug' => 'unrelated', 'price' => 100]);

        $this->getJson('/api/products?category=cookware')->assertOk()->assertJsonCount(2, 'data');
        $response = $this->getJson('/api/products/'.$product->slug)->assertOk();
        $response->assertJsonCount(1, 'related')->assertJsonPath('related.0.id', (string) $related->id);
        $this->assertArrayNotHasKey('collectionId', $response->json('data'));
        $home = $this->getJson('/api/home')->assertOk();
        $this->assertArrayNotHasKey('collections', $home->json('data'));
        $this->getJson('/api/collections')->assertNotFound();
    }

    public function test_catalog_uses_the_first_product_image_and_only_the_first_color(): void
    {
        $product = Product::query()->create([
            'slug' => 'single-color-bag',
            'title_en' => 'Single color bag',
            'price' => 500,
        ]);

        ProductImage::query()->create([
            'product_id' => $product->id,
            'image_path' => 'products/images/cover.webp',
            'sort_order' => 1,
        ]);
        ProductVariant::query()->create([
            'product_id' => $product->id,
            'color_en' => 'Black',
            'sku' => 'SINGLE-BLACK',
            'stock' => 4,
            'image_paths' => ['products/variants/black.webp'],
            'sort_order' => 1,
        ]);
        ProductVariant::query()->create([
            'product_id' => $product->id,
            'color_en' => 'Brown',
            'sku' => 'SINGLE-BROWN',
            'stock' => 7,
            'image_paths' => ['products/variants/brown.webp'],
            'sort_order' => 2,
        ]);

        $response = $this->getJson('/api/products?locale=en');

        $response->assertOk()
            ->assertJsonCount(1, 'data.0.variants')
            ->assertJsonPath('data.0.variants.0.color', 'Black')
            ->assertJsonPath('data.0.stock', 4);
        $this->assertStringEndsWith('/products/images/cover.webp', $response->json('data.0.featuredImage'));
    }
}
