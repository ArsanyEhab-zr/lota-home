<?php

use App\Http\Controllers\Api\AddressController;
use App\Http\Controllers\Api\CollectionController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\FcmController;
use App\Http\Controllers\Api\MetaEventController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymobController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SiteContentController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['success' => true]));
Route::post('/meta/events', [MetaEventController::class, 'store'])->middleware('throttle:120,1');

Route::get('/site-settings', [SiteContentController::class, 'settings']);
Route::get('/home', [SiteContentController::class, 'home']);
Route::get('/seo/{page}', [SiteContentController::class, 'seo'])->where('page', '[a-z-]+');
Route::get('/policies/{policy}', [SiteContentController::class, 'policy'])
    ->where('policy', 'privacy-policy|delivery-shipping-policy');

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/collections', [CollectionController::class, 'index']);
Route::get('/collections/{slug}', [CollectionController::class, 'show']);

Route::post('/orders', [OrderController::class, 'store']);
// Guest order numbers are deliberately opaque. Keep this route ahead of the
// generic order route so callers can recover an order on another browser
// without needing an OTP or a database id.
Route::get('/orders/lookup/{orderNumber}', [OrderController::class, 'lookup'])
    ->middleware('throttle:10,1')
    ->name('orders.lookup');
Route::get('/orders/{orderNumber}', [OrderController::class, 'show'])
    ->middleware('throttle:10,1');
Route::get('/addresses', [AddressController::class, 'index']);
Route::post('/addresses', [AddressController::class, 'store']);
Route::delete('/addresses', [AddressController::class, 'destroy']);
Route::post('/contact', [ContactMessageController::class, 'store']);

// Paymob Integration Callbacks
Route::get('/paymob/redirect', [PaymobController::class, 'redirect'])->name('paymob.redirect');
Route::post('/paymob/webhook', [PaymobController::class, 'webhook'])->name('paymob.webhook');

// FCM Push Notifications (Mobile App)
Route::post('/admin/fcm-token', [FcmController::class, 'storeToken']);
Route::post('/admin/test-notification', [FcmController::class, 'testNotification']);
