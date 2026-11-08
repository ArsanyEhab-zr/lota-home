<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PageSeo;
use App\Models\SitePolicy;
use App\Models\SiteSetting;
use App\Support\ApiTransformer;
use App\Support\LocalizedContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteContentController extends Controller
{
    public function settings(Request $request): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());

        return response()->json([
            'success' => true,
            'data' => ApiTransformer::settings($settings, $locale),
        ]);
    }

    public function home(Request $request): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());

        return response()->json([
            'success' => true,
            'data' => ApiTransformer::home($settings, $locale),
        ]);
    }

    public function seo(Request $request, string $page): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $seo = PageSeo::query()->where('page_key', $page)->firstOrFail();
        $title = LocalizedContent::resolve($seo, 'title', $locale);
        $description = LocalizedContent::resolve($seo, 'description', $locale);

        return response()->json([
            'success' => true,
            'data' => [
                'page' => $seo->page_key,
                'title' => $title['value'],
                'description' => $description['value'],
                'canonicalUrl' => $seo->canonical_url,
                'indexable' => $seo->is_indexable,
                'contentLocale' => $title['locale'],
                'direction' => LocalizedContent::direction($title['locale']),
            ],
        ]);
    }

    public function policy(Request $request, string $policy): JsonResponse
    {
        $settings = SiteSetting::current();
        $locale = ApiTransformer::effectiveLocale($settings, $request->string('locale')->toString());
        $sitePolicy = SitePolicy::query()->where('policy_key', $policy)->firstOrFail();

        // Keep the page internally consistent when one locale has not yet
        // been completed in the dashboard: resolve the body first, then use
        // that same language for its heading and introduction.
        $sections = LocalizedContent::resolve($sitePolicy, 'sections', $locale);
        $contentLocale = $sections['value'] === null ? $locale : $sections['locale'];

        return response()->json([
            'success' => true,
            'data' => [
                'key' => $sitePolicy->policy_key,
                'eyebrow' => LocalizedContent::resolve($sitePolicy, 'eyebrow', $contentLocale)['value'],
                'title' => LocalizedContent::resolve($sitePolicy, 'title', $contentLocale)['value'],
                'intro' => LocalizedContent::resolve($sitePolicy, 'intro', $contentLocale)['value'],
                'lastUpdatedAt' => $sitePolicy->last_updated_at?->toDateString(),
                'sections' => $this->policySections($sections['value']),
                'contentLocale' => $contentLocale,
                'direction' => LocalizedContent::direction($contentLocale),
            ],
        ]);
    }

    /** @return array<int, array{title: string, paragraphs: array<int, string>, items: array<int, string>}> */
    private function policySections(mixed $sections): array
    {
        if (! is_array($sections)) {
            return [];
        }

        return collect($sections)
            ->filter(static fn (mixed $section): bool => is_array($section))
            ->map(static fn (array $section): array => [
                'title' => (string) ($section['title'] ?? ''),
                'paragraphs' => self::policyLines($section['paragraphs'] ?? []),
                'items' => self::policyLines($section['items'] ?? []),
            ])
            ->values()
            ->all();
    }

    /** @return array<int, string> */
    private static function policyLines(mixed $lines): array
    {
        if (! is_array($lines)) {
            return [];
        }

        return collect($lines)
            ->filter(static fn (mixed $line): bool => is_string($line) && trim($line) !== '')
            ->map(static fn (string $line): string => trim($line))
            ->values()
            ->all();
    }
}
