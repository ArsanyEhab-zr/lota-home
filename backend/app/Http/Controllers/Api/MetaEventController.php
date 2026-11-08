<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MetaConversionsApiService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class MetaEventController extends Controller
{
    public function store(Request $request, MetaConversionsApiService $meta): JsonResponse
    {
        if (! config('services.meta.pixel_id') || ! config('services.meta.capi_token')) {
            return response()->json(['error' => 'Meta tracking is not configured'], 503);
        }

        $event = $request->validate([
            'eventName' => ['required', Rule::in(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase'])],
            'eventId' => ['required', 'string', 'max:100', 'regex:/^[A-Za-z0-9_-]+$/'],
            'eventSourceUrl' => ['required', 'url', 'max:2048'],
            'customData' => ['sometimes', 'array:value,currency,content_ids,content_type,contents,num_items'],
            'customData.value' => ['sometimes', 'numeric', 'min:0'],
            'customData.currency' => ['sometimes', 'string', 'regex:/^[A-Z]{3}$/'],
            'customData.content_ids' => ['sometimes', 'array', 'max:100'],
            'customData.content_ids.*' => ['string', 'max:100'],
            'customData.content_type' => ['sometimes', Rule::in(['product'])],
            'customData.contents' => ['sometimes', 'array', 'max:100'],
            'customData.contents.*' => ['array:id,quantity,item_price'],
            'customData.contents.*.id' => ['required', 'string', 'max:100'],
            'customData.contents.*.quantity' => ['required', 'integer', 'min:1'],
            'customData.contents.*.item_price' => ['required', 'numeric', 'min:0'],
            'customData.num_items' => ['sometimes', 'integer', 'min:0'],
            'fbp' => ['nullable', 'string', 'max:255'],
            'fbc' => ['nullable', 'string', 'max:255'],
        ]);

        $parts = parse_url($event['eventSourceUrl']);
        if (! is_array($parts) || ! in_array($parts['scheme'] ?? null, ['http', 'https'], true) || empty($parts['host'])) {
            return response()->json(['error' => 'Invalid event source URL'], 422);
        }
        $sourceOrigin = strtolower($parts['scheme'].'://'.$parts['host'].(isset($parts['port']) ? ':'.$parts['port'] : ''));
        $allowedOrigins = array_map(
            fn ($origin) => strtolower(rtrim((string) $origin, '/')),
            config('cors.allowed_origins', [])
        );
        if (! in_array($sourceOrigin, $allowedOrigins, true)) {
            return response()->json(['error' => 'Invalid event source URL'], 422);
        }
        if ($request->header('Origin') && strtolower($request->header('Origin')) !== $sourceOrigin) {
            return response()->json(['error' => 'Invalid origin'], 403);
        }

        try {
            $result = $meta->send($event, $request);
        } catch (ConnectionException) {
            Log::warning('Meta Conversions API connection failed');

            return response()->json(['error' => 'Meta is unavailable'], 502);
        }

        if (! $result['received']) {
            return response()->json(
                app()->isLocal() ? $result['body'] : ['error' => 'Meta did not accept the event'],
                502
            );
        }

        // The response contains Meta's actual events_received, messages, and fbtrace_id.
        return response()->json($result['body']);
    }
}
