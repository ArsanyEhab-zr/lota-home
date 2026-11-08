<?php

namespace Tests\Feature;

use App\Models\AdminFcmToken;
use App\Models\Order;
use App\Models\User;
use App\Services\FirebaseNotificationService;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Mockery;
use Tests\TestCase;

class FirebaseOrderNotificationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_admin_mobile_device_registration_uses_the_original_fields(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->postJson('/api/admin/fcm-token', [
            'token' => 'device-token',
            'email' => strtoupper($admin->email),
            'device_name' => 'Admin phone',
        ])->assertOk();

        $this->assertDatabaseHas('admin_fcm_tokens', [
            'token' => 'device-token',
            'user_id' => $admin->id,
            'device_name' => 'Admin phone',
        ]);
    }

    public function test_a_committed_order_sends_the_original_firebase_push_once(): void
    {
        $service = Mockery::mock(FirebaseNotificationService::class);
        $service->shouldReceive('sendNewOrderNotification')
            ->once()
            ->withArgs(fn (Order $order): bool => $order->order_number === 'GAZ-PUSH-TEST')
            ->andReturn(['success' => true, 'sent' => 1]);
        app()->instance(FirebaseNotificationService::class, $service);

        DB::transaction(fn (): Order => Order::query()->create([
            'order_number' => 'GAZ-PUSH-TEST',
            'customer_snapshot' => ['fullName' => 'Test customer'],
            'delivery_address_snapshot' => [],
            'subtotal' => 1250,
            'delivery_fee' => 0,
            'total' => 1250,
            'currency' => 'EGP',
            'payment_method' => 'cod',
        ]));

        $this->assertDatabaseCount('notifications', 0);
    }

    public function test_firebase_payload_uses_the_order_total(): void
    {
        AdminFcmToken::query()->create(['token' => 'device-token', 'device_name' => 'Test phone']);
        Http::fake(['fcm.googleapis.com/*' => Http::response(['name' => 'projects/gazelle-test/messages/1'])]);

        $service = Mockery::mock(FirebaseNotificationService::class)->makePartial();
        $service->shouldReceive('getAccessToken')->once()->andReturn('test-access-token');
        $service->shouldReceive('getProjectId')->once()->andReturn('gazelle-test');

        $order = new Order([
            'order_number' => 'GAZ-PAYLOAD-TEST',
            'customer_snapshot' => ['fullName' => 'Test customer'],
            'total' => 1250,
            'currency' => 'EGP',
        ]);
        $order->id = 999;

        $result = $service->sendNewOrderNotification($order);

        $this->assertSame(1, $result['sent']);
        Http::assertSent(fn ($request): bool => str_contains($request->url(), '/messages:send')
            && $request['message']['data']['order_number'] === 'GAZ-PAYLOAD-TEST'
            && $request['message']['data']['total'] === '1250.00');
    }
}
