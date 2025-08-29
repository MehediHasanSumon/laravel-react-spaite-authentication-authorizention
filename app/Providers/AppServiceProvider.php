<?php

namespace App\Providers;

use Carbon\Carbon;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Artisan;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Ensure storage symlink exists in production-like environments
        try {
            // Check if the storage directory exists in public path
            if (!file_exists(public_path('storage'))) {
                // Create the symlink
                Artisan::call('storage:link');
                
                // Log successful symlink creation
                \Illuminate\Support\Facades\Log::info('Storage symlink created successfully');
            } else {
                // Check if it's a proper symlink
                $target = readlink(public_path('storage'));
                if (!$target || !file_exists($target)) {
                    // Remove the broken symlink/directory and recreate it
                    if (is_link(public_path('storage'))) {
                        unlink(public_path('storage'));
                    } elseif (is_dir(public_path('storage'))) {
                        rmdir(public_path('storage'));
                    }
                    
                    // Create the symlink again
                    Artisan::call('storage:link');
                    \Illuminate\Support\Facades\Log::info('Storage symlink recreated successfully');
                }
            }
            
            // Ensure storage directories exist and are writable
            $this->ensureStorageDirectoriesExist();
            
        } catch (\Throwable $e) {
            // Log the error instead of silently ignoring
            \Illuminate\Support\Facades\Log::error('Failed to create storage symlink', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
        }
    }
    
    /**
     * Ensure storage directories exist and are writable
     */
    private function ensureStorageDirectoriesExist(): void
    {
        $directories = [
            'profile',
            'test',
            'logos'
        ];
        
        foreach ($directories as $dir) {
            $path = storage_path('app/public/' . $dir);
            
            if (!file_exists($path)) {
                if (mkdir($path, 0755, true)) {
                    \Illuminate\Support\Facades\Log::info('Created storage directory', ['path' => $path]);
                } else {
                    \Illuminate\Support\Facades\Log::warning('Failed to create storage directory', ['path' => $path]);
                }
            }
        }
    }
}
