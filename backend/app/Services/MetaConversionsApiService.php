<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MetaConversionsApiService
{
    /** @return array{status: int, body: array<string, mixed>, received: bool} */
    public function send(array $event, Request $request): array
    {
        $userData = array_filter([
            'client_ip_address' => $request->ip(),
            'client_user_agent' => $request->userAgent(),
            'fbp' => $event['fbp'] ?? $request->cookie('_fbp'),
            'fbc' => $event['fbc'] ?? $request->cookie('_fbc'),
        ], fn ($value) => is_string($value) && $value !== '');

        $payload = [
            'data' => [[
                'event_name' => $event['eventName'],
                'event_time' => time(),
                'event_id' => $event['eventId'],
                'event_source_url' => $event['eventSourceUrl'],
                'action_source' => 'website',
                'user_data' => $userData,
                'custom_data' => $event['customData'] ?? [],
            ]],
        ];

        $testCode = trim((string) config('services.meta.test_event_code', ''));
        if ($testCode !== '') {
            $payload['test_event_code'] = $testCode;
        }

        $version = (string) config('services.meta.graph_version', 'v24.0');
        $pixelId = (string) config('services.meta.pixel_id');
        $token = (string) config('services.meta.capi_token');
        $url = "https://graph.facebook.com/{$version}/{$pixelId}/events?access_token=".rawurlencode($token);

        $http = Http::asJson()->timeout(5);
        $caBundle = config('services.meta.ca_bundle');
        if (is_string($caBundle) && $caBundle !== '') {
            $http->withOptions(['verify' => $caBundle]);
        }

        $response = $http->post($url, $payload);
        $body = $response->json();
        $body = is_array($body) ? $body : [];
        $received = $response->successful() && (int) ($body['events_received'] ?? 0) > 0;

        if (app()->isLocal()) {
            Log::debug('Meta Conversions API response', [
                'status' => $response->status(),
                'response' => $body,
            ]);
        } elseif (! $received) {
            Log::warning('Meta Conversions API event was not accepted', [
                'status' => $response->status(),
                'code' => $body['error']['code'] ?? null,
            ]);
        }

        return ['status' => $response->status(), 'body' => $body, 'received' => $received];
    }
}
