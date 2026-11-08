<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Customer;
use App\Support\ApiTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $phone = self::cleanPhone($request->string('phone')->toString());

        if ($phone === '') {
            return response()->json(['success' => true, 'data' => []]);
        }

        $addresses = Address::query()
            ->whereHas('customer', fn ($query) => $query->where('phone', $phone))
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $addresses->map(fn (Address $address) => ApiTransformer::address($address))->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:8', 'max:30'],
            'address.id' => ['nullable', 'integer'],
            'address.label' => ['nullable', 'string', 'max:50'],
            'address.fullName' => ['required', 'string', 'max:255'],
            'address.phone' => ['required', 'string', 'max:30'],
            'address.country' => ['nullable', 'string', 'max:100'],
            'address.city' => ['required', 'string', 'max:100'],
            'address.area' => ['required', 'string', 'max:255'],
            'address.street' => ['required', 'string', 'max:255'],
            'address.building' => ['required', 'string', 'max:100'],
            'address.floorApartment' => ['required', 'string', 'max:100'],
            'address.details' => ['nullable', 'string', 'max:2000'],
            'address.isDefault' => ['nullable', 'boolean'],
        ]);

        $phone = self::cleanPhone($validated['phone']);
        $addressData = $validated['address'];
        $customer = Customer::query()->firstOrCreate(
            ['phone' => $phone],
            [
                'full_name' => $addressData['fullName'],
                'email' => null,
            ],
        );

        if ($addressData['isDefault'] ?? false) {
            $customer->addresses()->update(['is_default' => false]);
        }

        $addressId = $addressData['id'] ?? null;
        $address = is_numeric($addressId)
            ? $customer->addresses()->whereKey((int) $addressId)->first()
            : null;
        $attributes = [
            'label' => $addressData['label'] ?? 'Home',
            'full_name' => $addressData['fullName'],
            'phone' => self::cleanPhone($addressData['phone']),
            'country' => $addressData['country'] ?? 'Egypt',
            'city' => $addressData['city'],
            'area' => $addressData['area'],
            'street' => $addressData['street'],
            'building' => $addressData['building'],
            'floor_apartment' => $addressData['floorApartment'],
            'details' => $addressData['details'] ?? null,
            'is_default' => (bool) ($addressData['isDefault'] ?? false),
        ];

        $address ? $address->update($attributes) : $address = $customer->addresses()->create($attributes);

        return response()->json(['success' => true, 'data' => ApiTransformer::address($address)]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $phone = self::cleanPhone($request->string('phone')->toString());
        $addressId = $request->string('addressId')->toString();

        abort_unless($phone !== '' && is_numeric($addressId), 422, 'A valid address is required.');

        $address = Address::query()
            ->whereKey((int) $addressId)
            ->whereHas('customer', fn ($query) => $query->where('phone', $phone))
            ->firstOrFail();
        $address->delete();

        return response()->json(['success' => true]);
    }

    private static function cleanPhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone) ?? '';
    }
}
