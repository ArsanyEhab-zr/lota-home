<?php

use App\Http\Controllers\AdminLocaleController;
use Illuminate\Support\Facades\Route;

Route::get('/admin/locale/{locale}', AdminLocaleController::class)->name('admin.locale');

Route::get('/', fn () => response()->json([
    'name' => 'Gazelle API',
    'api' => url('/api/health'),
]));
