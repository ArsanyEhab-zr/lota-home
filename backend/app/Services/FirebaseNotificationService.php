<?php

namespace App\Services;

use App\Models\AdminFcmToken;
use App\Models\Order;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FirebaseNotificationService
{
    protected string $credentialsPath;

    public function __construct()
    {
        $this->credentialsPath = config('services.firebase.credentials') ?: storage_path('app/firebase/firebase-credentials.json');
    }

    /**
     * Get OAuth2 Google Access Token for FCM HTTP v1 API.
     */
    public function getAccessToken(): ?string
    {
        if (! file_exists($this->credentialsPath)) {
            Log::error('FCM Service Account JSON not found at: ' . $this->credentialsPath);
            return null;
        }

        return Cache::remember('fcm_google_access_token', 3500, function () {
            $json = json_decode(file_get_contents($this->credentialsPath), true);
            if (! $json || empty($json['client_email']) || empty($json['private_key'])) {
                Log::error('Invalid FCM Service Account credentials.');
                return null;
            }

            $clientEmail = $json['client_email'];
            $privateKey = $json['private_key'];

            $now = time();
            $header = self::base64UrlEncode(json_encode([
                'alg' => 'RS256',
                'typ' => 'JWT',
            ]));

            $payload = self::base64UrlEncode(json_encode([
                'iss' => $clientEmail,
                'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
                'aud' => 'https://oauth2.googleapis.com/token',
                'iat' => $now,
                'exp' => $now + 3600,
            ]));

            $signature = '';
            $dataToSign = "$header.$payload";
            $signed = openssl_sign($dataToSign, $signature, $privateKey, OPENSSL_ALGO_SHA256);

            if (! $signed) {
                Log::error('Failed to sign JWT with private key for Firebase FCM.');
                return null;
            }

            $jwt = "$dataToSign." . self::base64UrlEncode($signature);

            $http = Http::asForm()->timeout(10);
            $caBundle = config('services.meta.ca_bundle') ?: env('CURL_CA_BUNDLE');
            if (is_string($caBundle) && $caBundle !== '') {
                $http = $http->withOptions(['verify' => $caBundle]);
            } elseif (app()->isLocal()) {
                $http = $http->withoutVerifying();
            }

            $response = $http->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            if ($response->successful()) {
                return $response->json('access_token');
            }

            Log::error('Failed to obtain Google OAuth access token for FCM', [
                'status' => $response->status(),
                'response' => $response->json(),
            ]);

            return null;
        });
    }

    /**
     * Get Firebase Project ID from credentials.
     */
    public function getProjectId(): ?string
    {
        if (! file_exists($this->credentialsPath)) {
            return null;
        }

        $json = json_decode(file_get_contents($this->credentialsPath), true);
        return $json['project_id'] ?? null;
    }

    /**
     * Send order push notification to all registered Admin devices.
     */
    public function sendNewOrderNotification(Order $order): array
    {
        $tokens = AdminFcmToken::query()->pluck('token')->unique()->values()->all();

        if (empty($tokens)) {
            Log::info("FCM: No admin FCM tokens registered to send notification for order #{$order->order_number}.");
            return ['success' => false, 'sent' => 0, 'reason' => 'No admin tokens found'];
        }

        $accessToken = $this->getAccessToken();
        $projectId = $this->getProjectId();

        if (! $accessToken || ! $projectId) {
            Log::error("FCM: Cannot send notification - missing access token or project ID.");
            return ['success' => false, 'sent' => 0, 'reason' => 'Authentication failed'];
        }

        $order->loadMissing('items');

        $customerName = $order->customer_snapshot['fullName'] ?? $order->customer_snapshot['name'] ?? 'عميل جديد';
        $totalFormatted = number_format((float) $order->total, 2);
        $orderNumber = $order->order_number;

        $itemsSummary = [];
        foreach ($order->items ?? [] as $item) {
            $productName = $item->product_title ?: $item->product_title_ar ?: 'Product';
            $color = $item->color_name ?: $item->variant_name ?: $item->color_name_ar ?: $item->variant_name_ar;

            $itemText = $color ? "{$productName} ({$color})" : $productName;
            if (($item->quantity ?? 1) > 1) {
                $itemText .= " × {$item->quantity}";
            }
            $itemsSummary[] = $itemText;
        }

        $itemsText = ! empty($itemsSummary) ? implode('، ', $itemsSummary) : '';

        $title = "🛍️ طلب جديد (#{$orderNumber})";
        if ($itemsText !== '') {
            $body = "طلب جديد من {$customerName} بقيمة {$totalFormatted} {$order->currency}\nالمنتج: {$itemsText}";
        } else {
            $body = "طلب جديد من {$customerName} بقيمة {$totalFormatted} {$order->currency}";
        }

        $url = "https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send";

        $sentCount = 0;
        $failedCount = 0;
        $tokensToDelete = [];

        foreach ($tokens as $token) {
            $payload = [
                'message' => [
                    'token' => $token,
                    'notification' => [
                        'title' => $title,
                        'body' => $body,
                    ],
                    'data' => [
                        'order_id' => (string) $order->id,
                        'order_number' => (string) $orderNumber,
                        'total' => (string) $order->total,
                        'currency' => (string) $order->currency,
                        'customer_name' => (string) $customerName,
                        'products' => (string) $itemsText,
                        'type' => 'new_order',
                        'click_action' => 'FLUTTER_NOTIFICATION_CLICK',
                    ],
                    'android' => [
                        'priority' => 'HIGH',
                        'notification' => [
                            'channel_id' => 'gazelle_orders_channel',
                            'sound' => 'default',
                            'notification_priority' => 'PRIORITY_HIGH',
                            'default_sound' => true,
                            'default_vibrate_timings' => true,
                        ],
                    ],
                ],
            ];

            try {
                $http = Http::withToken($accessToken)
                    ->timeout(10)
                    ->withHeaders(['Content-Type' => 'application/json; UTF-8']);

                $caBundle = config('services.meta.ca_bundle') ?: env('CURL_CA_BUNDLE');
                if (is_string($caBundle) && $caBundle !== '') {
                    $http = $http->withOptions(['verify' => $caBundle]);
                } elseif (app()->isLocal()) {
                    $http = $http->withoutVerifying();
                }

                $response = $http->post($url, $payload);

                if ($response->successful()) {
                    $sentCount++;
                } else {
                    $failedCount++;
                    $resJson = $response->json();
                    $errorCode = $resJson['error']['details'][0]['errorCode'] ?? $resJson['error']['status'] ?? '';

                    Log::warning("FCM: Failed sending to token: " . substr($token, 0, 15) . "...", [
                        'response' => $resJson,
                    ]);

                    // Remove inactive or invalid tokens
                    if (in_array($errorCode, ['UNREGISTERED', 'INVALID_ARGUMENT', 'NOT_FOUND'])) {
                        $tokensToDelete[] = $token;
                    }
                }
            } catch (\Throwable $e) {
                $failedCount++;
                Log::error("FCM Exception sending to token: " . $e->getMessage());
            }
        }

        if (! empty($tokensToDelete)) {
            AdminFcmToken::whereIn('token', $tokensToDelete)->delete();
        }

        return [
            'success' => $sentCount > 0,
            'sent' => $sentCount,
            'failed' => $failedCount,
        ];
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
