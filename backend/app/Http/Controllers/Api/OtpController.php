<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OtpVerification;
use App\Support\ApiTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class OtpController extends Controller
{
    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate(['phone' => ['required', 'string', 'min:8', 'max:30']]);
        $phone = self::cleanPhone($validated['phone']);
        abort_if($phone === '', 422, 'A valid mobile phone number is required.');

        OtpVerification::query()->where('phone', $phone)->whereNull('verified_at')->delete();

        // Replace this local code with an SMS provider before production deployment.
        $code = app()->isLocal() ? '1234' : (string) random_int(1000, 9999);
        OtpVerification::query()->create([
            'phone' => $phone,
            'code' => Hash::make($code),
            'expires_at' => now()->addMinutes(10),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Verification code sent successfully.',
            'phone' => $phone,
            ...(app()->isLocal() ? ['demoCode' => $code] : []),
        ]);
    }

    public function verify(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:8', 'max:30'],
            'code' => ['required', 'string', 'min:4', 'max:6'],
        ]);
        $phone = self::cleanPhone($validated['phone']);
        $verification = OtpVerification::query()
            ->valid()
            ->where('phone', $phone)
            ->latest()
            ->first();

        if (! $verification || ! Hash::check($validated['code'], $verification->code)) {
            return response()->json(['success' => false, 'message' => 'Invalid or expired verification code.'], 422);
        }

        $verification->update(['verified_at' => now()]);
        Customer::query()->where('phone', $phone)->update(['phone_verified_at' => now()]);
        $orders = Order::query()
            ->where('customer_snapshot->phone', $phone)
            ->orWhereHas('customer', fn ($query) => $query->where('phone', $phone))
            ->with(['items', 'timeline'])
            ->latest()
            ->get();
        $addresses = Address::query()
            ->whereHas('customer', fn ($query) => $query->where('phone', $phone))
            ->orderByDesc('is_default')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Phone verified successfully.',
            'phone' => $phone,
            'sessionToken' => 'gazelle-guest-'.Str::random(40),
            'orders' => $orders->map(fn (Order $order) => ApiTransformer::order($order))->values(),
            'addresses' => $addresses->map(fn (Address $address) => ApiTransformer::address($address))->values(),
        ]);
    }

    private static function cleanPhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone) ?? '';
    }
}
