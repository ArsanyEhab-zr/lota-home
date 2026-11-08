<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\PaymobService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymobController extends Controller
{
    public function __construct(
        protected PaymobService $paymobService
    ) {}

    /**
     * Handle browser return after payment attempt.
     */
    public function redirect(Request $request): RedirectResponse
    {
        $frontendBase = rtrim((string) (config('app.frontend_url') ?: env('FRONTEND_URL', 'http://localhost:3000')), '/');
        $locale = in_array($request->query('locale'), ['ar', 'en'], true) ? $request->query('locale') : 'ar';

        $orderNumber = $request->query('special_reference')
            ?: $request->query('merchant_order_id')
            ?: $request->query('extra_order_number');

        $order = null;
        if ($orderNumber) {
            $order = Order::query()->where('order_number', $orderNumber)->first();
        }

        if (! $order && $request->filled('order')) {
            $paymobOrderId = (int) $request->query('order');
            $order = Order::query()
                ->where('payment_response->payload->intention_order_id', $paymobOrderId)
                ->orWhere('payment_response->payload->payment_keys->0->order_id', $paymobOrderId)
                ->first();
        }

        $isSuccess = filter_var($request->query('success'), FILTER_VALIDATE_BOOLEAN);
        $transactionId = (string) ($request->query('id') ?: 'N/A');

        if ($order) {
            if ($isSuccess) {
                $this->paymobService->markOrderPaid($order, $transactionId, 'Paymob Redirect', $request->all());

                return redirect()->away("{$frontendBase}/{$locale}/order-success/{$order->order_number}?payment=success");
            }

            $reason = (string) ($request->query('data_message') ?: 'Payment was not completed or was cancelled.');
            $this->paymobService->markOrderFailed($order, $transactionId, $reason, $request->all());

            return redirect()->away("{$frontendBase}/{$locale}/order-success/{$order->order_number}?payment=failed");
        }

        Log::warning('Paymob redirect received without matching order', $request->all());

        return redirect()->away("{$frontendBase}/{$locale}/orders");
    }

    /**
     * Handle Paymob server-to-server webhook callback.
     */
    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->all();
        $obj = (array) ($payload['obj'] ?? $payload);
        $receivedHmac = (string) ($request->query('hmac') ?: $request->header('x-hmac') ?: ($payload['hmac'] ?? ''));

        Log::info('Paymob webhook received', [
            'type' => $payload['type'] ?? 'UNKNOWN',
            'transaction_id' => $obj['id'] ?? null,
            'success' => $obj['success'] ?? null,
        ]);

        // If HMAC secret is configured, verify signature
        if (config('services.paymob.hmac')) {
            $isValid = $this->paymobService->verifyHmac($obj, $receivedHmac);
            if (! $isValid) {
                Log::warning('Paymob webhook HMAC verification failed', [
                    'received_hmac' => $receivedHmac,
                    'transaction_id' => $obj['id'] ?? null,
                ]);

                return response()->json(['error' => 'Invalid signature'], 403);
            }
        }

        $orderNumber = $obj['special_reference']
            ?? $obj['order']['merchant_order_id']
            ?? $obj['merchant_order_id']
            ?? null;

        $order = null;
        if ($orderNumber) {
            $order = Order::query()->where('order_number', $orderNumber)->first();
        }

        if (! $order && isset($obj['order']['id'])) {
            $paymobOrderId = (int) $obj['order']['id'];
            $order = Order::query()
                ->where('payment_response->payload->intention_order_id', $paymobOrderId)
                ->orWhere('payment_response->payload->payment_keys->0->order_id', $paymobOrderId)
                ->first();
        }

        if (! $order) {
            Log::warning('Paymob webhook: Order not found', ['orderNumber' => $orderNumber, 'obj' => $obj]);

            return response()->json(['success' => true, 'message' => 'Order not found']);
        }

        $isSuccess = filter_var($obj['success'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $transactionId = (string) ($obj['id'] ?? 'N/A');

        if ($isSuccess) {
            $source = 'Paymob Webhook';
            if (! empty($obj['source_data']['type'])) {
                $source .= ' - ' . $obj['source_data']['type'];
            }
            $this->paymobService->markOrderPaid($order, $transactionId, $source, $payload);
        } else {
            $reason = (string) ($obj['data_message'] ?? 'Transaction failed');
            $this->paymobService->markOrderFailed($order, $transactionId, $reason, $payload);
        }

        return response()->json(['success' => true]);
    }
}
