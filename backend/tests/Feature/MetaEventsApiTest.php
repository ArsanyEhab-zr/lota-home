<?php

namespace Tests\Feature;

use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MetaEventsApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config()->set('services.meta', [
            'pixel_id' => '123456789',
            'capi_token' => 'test-secret',
            'graph_version' => 'v24.0',
            'test_event_code' => 'TEST123',
        ]);
        config()->set('cors.allowed_origins', ['http://localhost:3000']);
    }

    private function event(): array
    {
        return [
            'eventName' => 'AddToCart',
            'eventId' => 'event-123',
            'eventSourceUrl' => 'http://localhost:3000/en/products/bag',
            'fbp' => 'fb.1.123.456',
            'fbc' => 'fb.1.123.click',
            'customData' => [
                'value' => 100,
                'currency' => 'EGP',
                'content_ids' => ['7'],
                'content_type' => 'product',
                'contents' => [['id' => '7', 'quantity' => 1, 'item_price' => 100]],
                'num_items' => 1,
            ],
        ];
    }

    public function test_it_sends_the_same_event_id_and_returns_metas_real_response(): void
    {
        Http::fake([
            'graph.facebook.com/*' => Http::response([
                'events_received' => 1,
                'messages' => [],
                'fbtrace_id' => 'trace-123',
            ]),
        ]);

        $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'User-Agent' => 'LotaHomeBrowser',
        ])->postJson('/api/meta/events', $this->event())
            ->assertOk()
            ->assertJsonPath('events_received', 1)
            ->assertJsonPath('fbtrace_id', 'trace-123');

        Http::assertSent(function (ClientRequest $request): bool {
            $payload = $request->data();
            $event = $payload['data'][0] ?? [];

            return str_contains($request->url(), '/v24.0/123456789/events?access_token=test-secret')
                && ($payload['test_event_code'] ?? null) === 'TEST123'
                && ($event['event_name'] ?? null) === 'AddToCart'
                && ($event['event_id'] ?? null) === 'event-123'
                && ($event['event_source_url'] ?? null) === 'http://localhost:3000/en/products/bag'
                && ($event['action_source'] ?? null) === 'website'
                && ($event['user_data']['client_user_agent'] ?? null) === 'LotaHomeBrowser'
                && ($event['user_data']['fbp'] ?? null) === 'fb.1.123.456'
                && ($event['user_data']['fbc'] ?? null) === 'fb.1.123.click'
                && ($event['custom_data']['currency'] ?? null) === 'EGP';
        });
    }

    public function test_it_omits_the_test_code_when_not_configured(): void
    {
        config()->set('services.meta.test_event_code', '');
        Http::fake(['graph.facebook.com/*' => Http::response(['events_received' => 1, 'messages' => []])]);

        $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/meta/events', $this->event())
            ->assertOk();

        Http::assertSent(fn (ClientRequest $request) => ! array_key_exists('test_event_code', $request->data()));
    }

    public function test_it_rejects_an_event_meta_did_not_receive(): void
    {
        Http::fake(['graph.facebook.com/*' => Http::response(['events_received' => 0, 'messages' => []])]);

        $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/meta/events', $this->event())
            ->assertStatus(502);
    }

    public function test_it_does_not_forward_invalid_events(): void
    {
        Http::fake();

        $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/meta/events', [...$this->event(), 'eventSourceUrl' => 'https://other.example/'])
            ->assertStatus(422);

        Http::assertNothingSent();
    }
}
