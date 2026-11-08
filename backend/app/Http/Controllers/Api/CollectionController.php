<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Collection;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Support\ApiTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $collections = Collection::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->when($request->boolean('featured'), fn ($query) => $query->where('is_featured', true))
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'count' => $collections->count(),
            'data' => $collections->map(fn (Collection $collection) => ApiTransformer::collection($collection, $settings, $locale))->values(),
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $collection = Collection::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->firstOrFail();
        $products = Product::query()
            ->where('collection_id', $collection->id)
            ->where('is_active', true)
            ->with(['collection', 'category', 'images', 'variants'])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'data' => ApiTransformer::collection($collection, $settings, $locale),
            'products' => $products->map(fn (Product $product) => ApiTransformer::product($product, $settings, $locale))->values(),
        ]);
    }
}
