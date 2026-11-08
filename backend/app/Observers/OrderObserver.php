<?php

namespace App\Observers;

use App\Models\Order;
use App\Services\FirebaseNotificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderObserver
{
    /**
     * Handle the Order "created" event.
     */
    public function created(Order $order): void
    {
        DB::afterCommit(function () use ($order) {
            try {
                app(FirebaseNotificationService::class)->sendNewOrderNotification($order);
            } catch (\Throwable $e) {
                Log::error('FCM Notification error in OrderObserver: ' . $e->getMessage());
            }
        });
    }
}
