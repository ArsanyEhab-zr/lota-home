<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Support\ApiTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $query = Product::query()
            ->where('is_active', true)
            ->with(['category', 'images', 'variants']);

        if ($category = $request->string('category')->trim()->toString()) {
            $query->whereHas('category', fn ($builder) => $builder->where('slug', $category)->where('is_active', true));
        }

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('title_ar', 'like', "%{$search}%")
                    ->orWhere('title_en', 'like', "%{$search}%")
                    ->orWhere('description_ar', 'like', "%{$search}%")
                    ->orWhere('description_en', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        match ($request->string('sort')->toString()) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'newest' => $query->latest(),
            default => $query->orderByDesc('is_featured')->orderBy('sort_order')->latest(),
        };

        $limit = min(max($request->integer('limit', 0), 0), 100);
        if ($limit > 0) {
            $query->limit($limit);
        }

        $products = $query->get();

        return response()->json([
            'success' => true,
            'count' => $products->count(),
            'data' => $products->map(fn (Product $product) => ApiTransformer::product($product, $settings, $locale))->values(),
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category', 'images', 'variants'])
            ->firstOrFail();

        $related = Product::query()
            ->where('is_active', true)
            ->whereKeyNot($product->id)
            ->when($product->category_id, fn ($query) => $query->where('category_id', $product->category_id))
            ->with(['category', 'images', 'variants'])
            ->limit(4)
            ->get();

        return response()->json([
            'success' => true,
            'data' => ApiTransformer::product($product, $settings, $locale),
            'related' => $related->map(fn (Product $item) => ApiTransformer::product($item, $settings, $locale))->values(),
        ]);
    }
}
