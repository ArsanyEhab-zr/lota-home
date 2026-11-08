<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminFcmToken;
use App\Models\Order;
use App\Models\User;
use App\Services\FirebaseNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FcmController extends Controller
{
    public function storeToken(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'max:500'],
            'email' => ['nullable', 'email'],
            'device_name' => ['nullable', 'string', 'max:255'],
        ]);

        $email = isset($validated['email']) ? strtolower(trim($validated['email'])) : null;
        $user = $email ? User::query()->where('email', $email)->first() : null;

        if ($user && ! $user->is_admin) {
            return response()->json(['success' => false, 'message' => 'Admin account required.'], 403);
        }

        AdminFcmToken::query()->updateOrCreate(
            ['token' => trim($validated['token'])],
            [
                'user_id' => $user?->id,
                'device_name' => $validated['device_name'] ?? 'Android Device',
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'FCM token registered.',
        ]);
    }

    public function testNotification(FirebaseNotificationService $notificationService): JsonResponse
    {
        if (! AdminFcmToken::query()->exists()) {
            return response()->json(['success' => false, 'message' => 'No admin devices are registered.'], 404);
        }

        $testOrder = new Order([
            'order_number' => 'GAZ-TEST',
            'customer_snapshot' => ['fullName' => 'عميل تجريبي'],
            'total' => 1500,
            'currency' => 'EGP',
        ]);
        $testOrder->id = 999;
        $testOrder->setRelation('items', collect([
            new \App\Models\OrderItem([
                'product_title_ar' => 'حقيبة جلد طبيعي كلاسيك',
                'product_title' => 'Classic Leather Bag',
                'color_name_ar' => 'هافان',
                'color_name' => 'Tan',
                'quantity' => 1,
            ]),
        ]));

        $result = $notificationService->sendNewOrderNotification($testOrder);

        return response()->json([
            'success' => $result['success'],
            'result' => $result,
        ]);
    }
}
