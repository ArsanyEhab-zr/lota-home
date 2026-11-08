<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\Customer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AddressApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_new_address_can_be_saved_for_a_customer(): void
    {
        $this->postJson('/api/addresses', [
            'phone' => '201001234567',
            'address' => [
                'label' => 'Home',
                'fullName' => 'New customer',
                'phone' => '201001234567',
                'country' => 'Egypt',
                'city' => 'Cairo',
                'area' => 'Maadi',
                'street' => 'Street 9',
                'building' => '12',
                'floorApartment' => '3 / 8',
                'isDefault' => true,
            ],
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.fullName', 'New customer')
            ->assertJsonPath('data.city', 'Cairo')
            ->assertJsonPath('data.isDefault', true);

        $this->assertDatabaseHas('customers', [
            'phone' => '201001234567',
            'full_name' => 'New customer',
        ]);
        $this->assertDatabaseHas('addresses', [
            'full_name' => 'New customer',
            'city' => 'Cairo',
            'is_default' => true,
        ]);
    }

    public function test_an_existing_address_can_be_updated_for_its_owner(): void
    {
        $customer = Customer::query()->create(['phone' => '201001234567', 'full_name' => 'Customer']);
        $address = Address::query()->create([
            'customer_id' => $customer->id,
            'label' => 'Home',
            'full_name' => 'Customer',
            'phone' => '201001234567',
            'country' => 'Egypt',
            'city' => 'Cairo',
            'area' => 'Maadi',
            'street' => 'Street 9',
            'building' => '12',
            'floor_apartment' => '3 / 8',
            'is_default' => true,
        ]);

        $this->postJson('/api/addresses', [
            'phone' => '201001234567',
            'address' => [
                'id' => $address->id,
                'fullName' => 'Updated customer',
                'phone' => '201001234567',
                'city' => 'Cairo',
                'area' => 'Zamalek',
                'street' => '26 July Street',
                'building' => '14',
                'floorApartment' => '4 / 10',
                'isDefault' => true,
            ],
        ])
            ->assertOk()
            ->assertJsonPath('data.id', (string) $address->id)
            ->assertJsonPath('data.area', 'Zamalek');

        $this->assertDatabaseCount('addresses', 1);
        $this->assertDatabaseHas('addresses', ['id' => $address->id, 'area' => 'Zamalek']);
    }
}
