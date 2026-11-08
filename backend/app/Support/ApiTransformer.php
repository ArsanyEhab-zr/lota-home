<?php

namespace App\Support;

use App\Models\Address;
use App\Models\Collection;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use App\Models\SocialLink;
use Illuminate\Database\Eloquent\Model;

class ApiTransformer
{
    public static function effectiveLocale(SiteSetting $settings, ?string $requestedLocale): string
    {
        return $settings->effectiveLocale(LocalizedContent::normalize($requestedLocale, $settings->default_locale));
    }

    /** @return array<string, mixed> */
    public static function settings(SiteSetting $settings, string $locale): array
    {
        $brand = self::pair($settings, 'brand_name', $settings, $locale);

        return [
            'brandName' => $brand['current']['value'] ?? 'Gazelle',
            'brandNameAr' => $brand['ar']['value'] ?? 'Gazelle',
            'brandNameEn' => $brand['en']['value'] ?? 'Gazelle',
            'logo' => ApiImage::url($settings->logo_path),
            'email' => $settings->email,
            'phone' => $settings->phone,
            'whatsapp' => $settings->whatsapp,
            'whatsappDisplay' => $settings->whatsapp_display,
            'address' => $settings->address,
            'enabledLocales' => $settings->enabledLocales(),
            'defaultLocale' => $settings->effectiveLocale($settings->default_locale),
            'requestedLocale' => $locale,
            'currency' => $settings->currency,
            'shipping' => [
                'freeShippingEnabled' => $settings->isFreeShippingEnabled(),
                'freeThreshold' => (float) $settings->free_shipping_threshold,
                'deliveryFee' => (float) $settings->delivery_fee,
            ],
            'deliveryCities' => DeliveryCities::forApi($settings->delivery_cities, $locale, (float) $settings->delivery_fee),
            'paymentMethods' => PaymentMethodSettings::forApi($settings->payment_methods, $locale),
            'socialLinks' => SocialLink::query()
                ->where('is_active', true)
                ->whereNotNull('url')
                ->where('url', '!=', '')
                ->orderBy('sort_order')
                ->get(['id', 'platform', 'url'])
                ->map(fn (SocialLink $link) => [
                    'id' => (string) $link->id,
                    'platform' => $link->platform,
                    'url' => $link->url,
                ])
                ->values()
                ->all(),
        ];
    }

    /** @return array<string, mixed> */
    public static function home(SiteSetting $settings, string $locale): array
    {
        $hero = self::section($settings, 'hero', $locale);
        $aboutHome = self::section($settings, 'about_home', $locale);
        $aboutPage = self::section($settings, 'about_page', $locale);
        $showHeroImage = $settings->shouldShowHeroImage();
        $showAboutImages = $settings->shouldShowAboutImages();
        $collections = Collection::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->where('is_active', true)])
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->limit(6)
            ->get();
        $products = Product::query()
            ->where('is_active', true)
            ->with(['collection', 'category', 'images', 'variants'])
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->limit(6)
            ->get();

        return [
            'settings' => self::settings($settings, $locale),
            'navigation' => self::section($settings, 'navigation', $locale),
            'hero' => [
                ...$hero,
                'showImage' => $showHeroImage,
                'image' => $showHeroImage ? ApiImage::url($settings->hero_image_path) : null,
            ],
            'aboutHome' => [
                ...$aboutHome,
                'showImages' => $showAboutImages,
                'primaryImage' => $showAboutImages ? ApiImage::url($settings->about_home_primary_image_path) : null,
                'secondaryImage' => $showAboutImages ? ApiImage::url($settings->about_home_secondary_image_path) : null,
            ],
            'about' => [
                ...$aboutHome,
                'showImages' => $showAboutImages,
                'primaryImage' => $showAboutImages ? ApiImage::url($settings->about_home_primary_image_path) : null,
                'secondaryImage' => $showAboutImages ? ApiImage::url($settings->about_home_secondary_image_path) : null,
            ],
            'aboutPage' => [
                ...$aboutPage,
                'showImage' => $showAboutImages,
                'image' => $showAboutImages ? ApiImage::url($settings->about_page_image_path) : null,
            ],
            'contact' => self::section($settings, 'contact', $locale),
            'footer' => self::section($settings, 'footer', $locale),
            'collections' => $collections->map(fn (Collection $collection) => self::collection($collection, $settings, $locale))->values()->all(),
            'products' => $products->map(fn (Product $product) => self::product($product, $settings, $locale))->values()->all(),
        ];
    }

    /** @return array<string, mixed> */
    public static function product(Product $product, SiteSetting $settings, string $locale): array
    {
        $title = self::pair($product, 'title', $settings, $locale);
        $tagline = self::pair($product, 'tagline', $settings, $locale);
        $description = self::pair($product, 'description', $settings, $locale);
        $material = self::pair($product, 'material', $settings, $locale);
        $hardware = self::pair($product, 'hardware', $settings, $locale);
        $closure = self::pair($product, 'closure', $settings, $locale);
        $strap = self::pair($product, 'strap', $settings, $locale);
        $care = self::pair($product, 'care', $settings, $locale);
        $category = $product->category ? self::pair($product->category, 'name', $settings, $locale) : self::emptyPair($locale);
        $collection = $product->collection ? self::pair($product->collection, 'title', $settings, $locale) : self::emptyPair($locale);
        $images = $product->images->map(fn (ProductImage $image) => ApiImage::url($image->image_path))->filter()->values();

        return [
            'id' => (string) $product->id,
            'slug' => $product->slug,
            'title' => $title['en']['value'],
            'titleAr' => $title['ar']['value'],
            'tagline' => $tagline['en']['value'],
            'taglineAr' => $tagline['ar']['value'],
            // Product descriptions come from a rich-text editor. The
            // storefront renders plain text, so strip editor markup and turn
            // empty markup such as <p></p> into an empty string.
            'description' => self::plainText($description['en']['value']),
            'descriptionAr' => self::plainText($description['ar']['value']),
            'price' => (float) $product->price,
            'compareAtPrice' => $product->compare_at_price === null ? null : (float) $product->compare_at_price,
            'currency' => $product->currency,
            'collectionId' => $product->collection_id ? (string) $product->collection_id : null,
            'collectionSlug' => $product->collection?->slug,
            'collectionTitle' => $collection['current']['value'],
            // Catalog imports may not include categories. Keep the public API
            // string-shaped so storefront filters never receive a null value.
            'category' => $category['en']['value'] ?? '',
            'categoryAr' => $category['ar']['value'] ?? '',
            'images' => $images->all(),
            'featuredImage' => ApiImage::url($product->coverImagePath()),
            'isFeatured' => $product->is_featured,
            'isNew' => $product->is_new,
            'dimensions' => [
                'width' => $product->width,
                'height' => $product->height,
                'depth' => $product->depth,
            ],
            'material' => $material['en']['value'],
            'materialAr' => $material['ar']['value'],
            'hardware' => $hardware['en']['value'],
            'hardwareAr' => $hardware['ar']['value'],
            'closure' => $closure['en']['value'],
            'closureAr' => $closure['ar']['value'],
            'strap' => $strap['en']['value'],
            'strapAr' => $strap['ar']['value'],
            'care' => $care['en']['value'],
            'careAr' => $care['ar']['value'],
            'stock' => $product->availableStock(),
            'variants' => $product->variants->take(1)->where('is_active', true)->map(fn (ProductVariant $variant) => self::variant($variant, $settings, $locale))->values()->all(),
            'seoTitle' => self::pair($product, 'seo_title', $settings, $locale)['current']['value'],
            'metaDescription' => self::pair($product, 'meta_description', $settings, $locale)['current']['value'],
            'contentLocale' => $description['current']['locale'],
            'direction' => LocalizedContent::direction($description['current']['locale']),
        ];
    }

    /** @return array<string, mixed> */
    public static function collection(Collection $collection, SiteSetting $settings, string $locale): array
    {
        $title = self::pair($collection, 'title', $settings, $locale);
        $description = self::pair($collection, 'description', $settings, $locale);

        return [
            'id' => (string) $collection->id,
            'slug' => $collection->slug,
            'title' => $title['en']['value'],
            'titleAr' => $title['ar']['value'],
            // Collection descriptions are entered through a rich-text editor,
            // while all storefront collection views render a short summary.
            // Sending plain text avoids exposing editor markup such as <p></p>.
            'description' => self::plainText($description['en']['value']),
            'descriptionAr' => self::plainText($description['ar']['value']),
            'image' => ApiImage::url($collection->cover_image_path),
            'itemCount' => (int) ($collection->products_count ?? $collection->products()->where('is_active', true)->count()),
            'featured' => $collection->is_featured,
            'contentLocale' => $description['current']['locale'],
            'direction' => LocalizedContent::direction($description['current']['locale']),
        ];
    }

    /** @return array<string, mixed> */
    public static function address(Address $address): array
    {
        return [
            'id' => (string) $address->id,
            'label' => $address->label,
            'fullName' => $address->full_name,
            'phone' => $address->phone,
            'country' => $address->country,
            'city' => $address->city,
            'area' => $address->area,
            'street' => $address->street,
            'building' => $address->building,
            'floorApartment' => $address->floor_apartment,
            'details' => $address->details,
            'isDefault' => $address->is_default,
        ];
    }

    /** @return array<string, mixed> */
    public static function order(Order $order): array
    {
        $customerSnapshot = is_array($order->customer_snapshot) ? $order->customer_snapshot : [];
        $customer = $order->customer;
        $addresses = $customer?->addresses;
        $fallbackAddress = $addresses?->firstWhere('is_default', true)
            ?? $addresses?->sortByDesc('id')->first();

        return [
            'id' => (string) $order->id,
            'orderNumber' => $order->order_number,
            'createdAt' => $order->created_at?->toIso8601String(),
            'customer' => [
                'fullName' => self::snapshotValue($customerSnapshot, ['fullName', 'full_name', 'name'], $customer?->full_name) ?? '',
                'phone' => self::snapshotValue($customerSnapshot, ['phone', 'mobile', 'mobilePhone'], $customer?->phone) ?? '',
                'email' => self::snapshotValue($customerSnapshot, ['email', 'emailAddress'], $customer?->email) ?? '',
            ],
            'deliveryAddress' => self::addressSnapshot($order->delivery_address_snapshot, $fallbackAddress, $customer),
            'items' => $order->items->map(fn ($item) => [
                'productId' => $item->product_id ? (string) $item->product_id : '',
                'productTitle' => $item->product_title,
                'productTitleAr' => $item->product_title_ar,
                'variantName' => $item->color_name ?: $item->variant_name,
                'variantNameAr' => $item->color_name_ar ?: $item->variant_name_ar,
                'colorHex' => $item->color_hex,
                'image' => ApiImage::url($item->image_path),
                'quantity' => $item->quantity,
                'unitPrice' => (float) $item->unit_price,
                'originalUnitPrice' => $item->original_unit_price === null ? null : (float) $item->original_unit_price,
                'discountAmount' => $item->discount_amount === null ? null : (float) $item->discount_amount,
                'totalPrice' => (float) $item->total_price,
            ])->values()->all(),
            'subtotal' => (float) $order->subtotal,
            'discountTotal' => $order->discount_total === null ? null : (float) $order->discount_total,
            'deliveryFee' => (float) $order->delivery_fee,
            'total' => (float) $order->total,
            'currency' => $order->currency,
            'paymentMethod' => $order->payment_method,
            'paymentStatus' => $order->payment_status,
            'paymentReference' => $order->payment_reference,
            'status' => $order->status,
            'orderNotes' => $order->order_notes,
            'timeline' => $order->timeline->map(fn ($event) => [
                'status' => $event->status,
                'timestamp' => $event->occurred_at?->toIso8601String(),
                'note' => $event->note_en,
                'noteAr' => $event->note_ar,
            ])->values()->all(),
        ];
    }

    /** @return array<string, mixed> */
    private static function variant(ProductVariant $variant, SiteSetting $settings, string $locale): array
    {
        $name = self::pair($variant, 'name', $settings, $locale);
        $color = self::pair($variant, 'color', $settings, $locale);
        $paths = $variant->imagePaths();
        $images = array_map(ApiImage::url(...), $paths);

        return [
            'id' => (string) $variant->id,
            'name' => $color['en']['value'] ?: $name['en']['value'],
            'nameAr' => $color['ar']['value'] ?: $name['ar']['value'],
            'color' => $color['en']['value'],
            'colorAr' => $color['ar']['value'],
            'colorHex' => $variant->color_hex,
            'inStock' => $variant->is_active && $variant->stock > 0,
            'sku' => $variant->sku,
            'image' => $images[0] ?? null,
            'images' => $images,
        ];
    }

    /** @return array<string, mixed> */
    private static function section(SiteSetting $settings, string $key, string $locale): array
    {
        $requested = $settings->{$key.'_'.$locale};
        $fallbackLocale = $locale === 'ar' ? 'en' : 'ar';
        $fallback = $settings->{$key.'_'.$fallbackLocale};
        $content = filled($requested) ? $requested : ($fallback ?? []);
        $contentLocale = filled($requested) ? $locale : $fallbackLocale;

        return [
            ...(is_array($content) ? $content : []),
            'contentLocale' => $contentLocale,
            'direction' => LocalizedContent::direction($contentLocale),
        ];
    }

    /** @return array{en: array{value: mixed, locale: string}, ar: array{value: mixed, locale: string}, current: array{value: mixed, locale: string}} */
    private static function pair(Model $model, string $field, SiteSetting $settings, string $locale): array
    {
        $enLocale = $settings->en_enabled ? 'en' : $locale;
        $arLocale = $settings->ar_enabled ? 'ar' : $locale;

        return [
            'en' => LocalizedContent::resolve($model, $field, $enLocale),
            'ar' => LocalizedContent::resolve($model, $field, $arLocale),
            'current' => LocalizedContent::resolve($model, $field, $locale),
        ];
    }

    /** @return array{en: array{value: null, locale: string}, ar: array{value: null, locale: string}, current: array{value: null, locale: string}} */
    private static function emptyPair(string $locale): array
    {
        return [
            'en' => ['value' => null, 'locale' => 'en'],
            'ar' => ['value' => null, 'locale' => 'ar'],
            'current' => ['value' => null, 'locale' => $locale],
        ];
    }

    private static function plainText(mixed $content): string
    {
        if (! is_string($content)) {
            return '';
        }

        return str(html_entity_decode(strip_tags($content ?? ''), ENT_QUOTES | ENT_HTML5, 'UTF-8'))
            ->replaceMatches('/\s+/u', ' ')
            ->trim()
            ->toString();
    }

    /** @param array<string, mixed>|null $snapshot */
    private static function addressSnapshot(?array $snapshot, ?Address $fallbackAddress = null, ?Customer $customer = null): array
    {
        $snapshot ??= [];

        return [
            'id' => (string) self::snapshotValue($snapshot, ['id'], $fallbackAddress?->id),
            'label' => self::snapshotValue($snapshot, ['label'], $fallbackAddress?->label) ?? 'Home',
            'fullName' => self::snapshotValue($snapshot, ['fullName', 'full_name'], $fallbackAddress?->full_name ?? $customer?->full_name) ?? '',
            'phone' => self::snapshotValue($snapshot, ['phone'], $fallbackAddress?->phone ?? $customer?->phone) ?? '',
            'country' => self::snapshotValue($snapshot, ['country'], $fallbackAddress?->country) ?? 'Egypt',
            'city' => self::snapshotValue($snapshot, ['city', 'governorate'], $fallbackAddress?->city) ?? '',
            'area' => self::snapshotValue($snapshot, ['area', 'district'], $fallbackAddress?->area) ?? '',
            'street' => self::snapshotValue($snapshot, ['street', 'address'], $fallbackAddress?->street) ?? '',
            'building' => self::snapshotValue($snapshot, ['building'], $fallbackAddress?->building) ?? '',
            'floorApartment' => self::snapshotValue($snapshot, ['floorApartment', 'floor_apartment'], $fallbackAddress?->floor_apartment) ?? '',
            'details' => self::snapshotValue($snapshot, ['details', 'notes'], $fallbackAddress?->details),
            'isDefault' => array_key_exists('isDefault', $snapshot)
                ? (bool) $snapshot['isDefault']
                : (bool) $fallbackAddress?->is_default,
        ];
    }

    /** @param array<string, mixed> $snapshot @param array<int, string> $keys */
    private static function snapshotValue(array $snapshot, array $keys, mixed $fallback = null): mixed
    {
        foreach ($keys as $key) {
            if (filled($snapshot[$key] ?? null)) {
                return $snapshot[$key];
            }
        }

        return $fallback;
    }
}
