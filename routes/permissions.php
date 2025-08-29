<?php

use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\RoleController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('admin')->group(function () {
    // Roles routes
    Route::get('/roles', [RoleController::class, 'index'])->name('admin.roles.index');
    Route::get('/roles/export', [RoleController::class, 'export'])->name('admin.roles.export');
    Route::post('/roles', [RoleController::class, 'store'])->name('admin.roles.store');
    Route::put('/roles/{id}', [RoleController::class, 'update'])->name('admin.roles.update');
    Route::post('/roles/delete', [RoleController::class, 'destroy'])->name('admin.roles.destroy');

    // Permission routes
    Route::get('/permissions', [PermissionController::class, 'index'])->name('admin.permissions.index');
    Route::get('/permissions/export', [PermissionController::class, 'export'])->name('admin.permissions.export');
    Route::post('/permissions', [PermissionController::class, 'store'])->name('admin.permissions.store');
    Route::put('/permissions/{id}', [PermissionController::class, 'update'])->name('admin.permissions.update');
    Route::post('/permissions/delete', [PermissionController::class, 'destroy'])->name('admin.permissions.destroy');
});
