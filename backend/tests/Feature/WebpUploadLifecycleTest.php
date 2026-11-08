<?php

namespace Tests\Feature;

use App\Models\Collection;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WebpUploadLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_replacing_a_dashboard_image_converts_it_and_removes_the_previous_file(): void
    {
        Storage::fake('public');
        $disk = Storage::disk('public');
        $this->createPng($disk->path('collections/first.png'));

        $collection = Collection::query()->create([
            'slug' => 'image-lifecycle',
            'title_en' => 'Image lifecycle',
            'cover_image_path' => 'collections/first.png',
        ]);

        $this->assertSame('collections/first.webp', $collection->cover_image_path);
        $disk->assertExists('collections/first.webp');
        $disk->assertMissing('collections/first.png');

        $this->createPng($disk->path('collections/second.png'));
        $collection->update(['cover_image_path' => 'collections/second.png']);

        $this->assertSame('collections/second.webp', $collection->fresh()->cover_image_path);
        $disk->assertMissing('collections/first.webp');
        $disk->assertMissing('collections/second.png');
        $disk->assertExists('collections/second.webp');
    }

    public function test_variant_images_can_be_reordered_and_the_first_becomes_the_cover(): void
    {
        Storage::fake('public');
        $disk = Storage::disk('public');
        $this->createPng($disk->path('products/variants/primary.png'));
        $this->createPng($disk->path('products/variants/detail-one.png'));
        $this->createPng($disk->path('products/variants/detail-two.png'));

        $product = Product::query()->create([
            'slug' => 'variant-gallery-test',
            'title_en' => 'Variant gallery test',
            'price' => 100,
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => 'VARIANT-GALLERY-TEST',
            'stock' => 2,
            'image_paths' => [
                'products/variants/primary.png',
                'products/variants/detail-one.png',
                'products/variants/detail-two.png',
            ],
        ]);

        $this->assertSame([
            'products/variants/primary.webp',
            'products/variants/detail-one.webp',
            'products/variants/detail-two.webp',
        ], $variant->image_paths);
        $disk->assertMissing('products/variants/detail-one.png');

        $this->getJson('/api/products/variant-gallery-test')
            ->assertOk()
            ->assertJsonCount(3, 'data.variants.0.images')
            ->assertJsonPath('data.variants.0.image', url($disk->url('products/variants/primary.webp')))
            ->assertJsonPath('data.variants.0.images.1', url($disk->url('products/variants/detail-one.webp')));

        $variant->update(['image_paths' => [
            'products/variants/detail-two.webp',
            'products/variants/primary.webp',
        ]]);
        $disk->assertMissing('products/variants/detail-one.webp');
        $disk->assertExists('products/variants/detail-two.webp');
        $this->assertSame('products/variants/detail-two.webp', $product->fresh()->coverImagePath());
        $this->getJson('/api/products/variant-gallery-test')
            ->assertJsonPath('data.variants.0.images.0', url($disk->url('products/variants/detail-two.webp')));
    }

    public function test_existing_primary_variant_image_moves_into_the_ordered_gallery(): void
    {
        Storage::fake('public');
        $disk = Storage::disk('public');
        $this->createPng($disk->path('products/variants/old-primary.png'));
        $this->createPng($disk->path('products/variants/old-detail.png'));

        $product = Product::query()->create([
            'slug' => 'legacy-variant-gallery-test',
            'title_en' => 'Legacy variant gallery test',
            'price' => 100,
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => 'LEGACY-VARIANT-GALLERY',
            'image_path' => 'products/variants/old-primary.png',
            'image_paths' => ['products/variants/old-detail.png'],
        ]);

        $migration = require database_path('migrations/2026_10_17_000300_consolidate_variant_images.php');
        $migration->up();

        $this->assertNull($variant->fresh()->image_path);
        $this->assertSame([
            'products/variants/old-primary.webp',
            'products/variants/old-detail.webp',
        ], $variant->fresh()->image_paths);
        $disk->assertExists('products/variants/old-primary.webp');
    }

    public function test_existing_admin_image_order_is_preserved_when_display_and_storage_are_aligned(): void
    {
        $product = Product::query()->create([
            'slug' => 'image-order-alignment-test',
            'title_en' => 'Image order alignment test',
            'price' => 100,
        ]);
        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => 'IMAGE-ORDER-ALIGNMENT',
            // The old uploader stored the bottom image first.
            'image_paths' => ['products/variants/bottom.webp', 'products/variants/top.webp'],
        ]);

        $migration = require database_path('migrations/2026_10_17_000400_align_variant_image_order.php');
        $migration->up();

        $this->assertSame([
            'products/variants/top.webp',
            'products/variants/bottom.webp',
        ], $variant->fresh()->image_paths);
        $this->assertSame('products/variants/top.webp', $product->fresh()->coverImagePath());

        $migration->down();
        $this->assertSame([
            'products/variants/bottom.webp',
            'products/variants/top.webp',
        ], $variant->fresh()->image_paths);
    }

    public function test_first_variant_image_is_the_product_cover_even_without_product_images(): void
    {
        $product = Product::query()->create([
            'slug' => 'first-variant-cover-test',
            'title_en' => 'First variant cover test',
            'price' => 100,
        ]);
        ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => 'COVER-LATER',
            'sort_order' => 2,
            'image_path' => 'products/variants/later.webp',
        ]);
        $first = ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => 'COVER-FIRST',
            'sort_order' => 1,
            'image_paths' => ['products/variants/cover.webp', 'products/variants/detail.webp'],
        ]);

        $this->assertSame('products/variants/cover.webp', $product->fresh()->coverImagePath());

        $this->getJson('/api/products/first-variant-cover-test')
            ->assertOk()
            ->assertJsonPath('data.variants.0.id', (string) $first->id)
            ->assertJsonPath('data.featuredImage', url(Storage::disk('public')->url('products/variants/cover.webp')));
    }

    private function createPng(string $path): void
    {
        $directory = dirname($path);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $image = imagecreatetruecolor(12, 12);
        imagefill($image, 0, 0, imagecolorallocate($image, 128, 70, 36));
        imagepng($image, $path);
        imagedestroy($image);
    }
}
