<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Admin\UserController;


Route::middleware(['auth', 'verified'])->prefix('account/admin')->group(function () {

    // Users
    Route::get('/users', [UserController::class, 'index'])->name('admin.users.index');
    Route::put('/admin/users/update-status/{id}', [UserController::class, 'updateStatus'])->name('admin.users.updatestatus');
    Route::put('/admin/users/verify-user/{id}', [UserController::class, 'verifyUser'])->name('admin.users.verifyuser');
    Route::post('/users', [UserController::class, 'store'])->name('admin.users.store');
    Route::put('/users/{id}', [UserController::class, 'update'])->name('admin.users.update');
    Route::post('/users/delete', [UserController::class, 'destroy'])->name('admin.users.destroy');






});
