<?php

use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;


Route::get('/', function () {
    if (Auth::check()) {
        return redirect()->route('dashboard');
    } else {
        return redirect()->route('login');
    }
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])->name('dashboard');
});





require __DIR__ . '/admin.php';
require __DIR__ . '/permissions.php';
require __DIR__ . '/settings.php';
require __DIR__ . '/report.php';
require __DIR__ . '/auth.php';
