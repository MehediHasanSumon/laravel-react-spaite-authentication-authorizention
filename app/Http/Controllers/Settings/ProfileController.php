<?php

namespace App\Http\Controllers\Settings;

use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Contracts\Auth\MustVerifyEmail;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(Request $request)
    {
        $user = $request->user();

        // Log the request data for debugging
        Log::info('Profile update request', [
            'has_file' => $request->hasFile('image'),
            'file_size' => $request->file('image')?->getSize(),
            'file_mime' => $request->file('image')?->getMimeType(),
            'request_data' => $request->all()
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'image' => ['nullable', 'image', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            try {
                // Check if the storage directory exists and is writable
                $storageDir = storage_path('app/public/profile');
                if (!file_exists($storageDir)) {
                    Log::info('Creating profile storage directory', ['path' => $storageDir]);
                    if (!mkdir($storageDir, 0755, true)) {
                        throw new \Exception('Failed to create storage directory: ' . $storageDir);
                    }
                }
                
                // Check if directory is writable
                if (!is_writable($storageDir)) {
                    throw new \Exception('Storage directory is not writable: ' . $storageDir);
                }
                
                // Delete old image if it exists
                if ($user->image) {
                    Log::info('Attempting to delete old profile image', ['path' => $user->image]);
                    if (Storage::disk('public')->exists($user->image)) {
                        Storage::disk('public')->delete($user->image);
                        Log::info('Old profile image deleted successfully', ['path' => $user->image]);
                    } else {
                        Log::warning('Old profile image not found for deletion', ['path' => $user->image]);
                    }
                }
                
                // Store the new image
                $file = $request->file('image');
                
                // Verify file is valid
                if (!$file->isValid()) {
                    throw new \Exception('Uploaded file is not valid: ' . $file->getErrorMessage());
                }
                
                $path = $file->store('profile', 'public');
                
                if (!$path) {
                    throw new \Exception('Failed to store image');
                }
                
                // Verify the file was actually stored
                if (!Storage::disk('public')->exists($path)) {
                    throw new \Exception('File was not stored properly');
                }
                
                $validated['image'] = $path;
                
                Log::info('Image stored successfully', [
                    'path' => $path,
                    'full_url' => Storage::disk('public')->url($path),
                    'exists' => Storage::disk('public')->exists($path),
                    'file_size' => $file->getSize(),
                    'file_mime' => $file->getMimeType()
                ]);
                
            } catch (\Exception $e) {
                Log::error('Failed to store image', [
                    'error' => $e->getMessage(), 
                    'trace' => $e->getTraceAsString(),
                    'file_exists' => $request->hasFile('image'),
                    'file_valid' => $request->file('image') && $request->file('image')->isValid(),
                    'storage_dir_exists' => file_exists(storage_path('app/public/profile')),
                    'storage_dir_writable' => is_writable(storage_path('app/public/profile')),
                    'public_storage_path' => public_path('storage'),
                    'public_storage_exists' => file_exists(public_path('storage'))
                ]);
                return back()->withErrors(['image' => 'Failed to upload image: ' . $e->getMessage()]);
            }
        }

        try {
            $user->update($validated);
            Log::info('Profile updated successfully', ['user_id' => $user->id]);
            return back()->with('success', 'Profile updated successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to update profile', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->withErrors(['general' => 'Failed to update profile: ' . $e->getMessage()]);
        }
    }

    /**
     * Test method to verify upload functionality
     */
    public function testUpload(Request $request)
    {
        try {
            // Log the request data for debugging
            Log::info('Test upload request', [
                'has_file' => $request->hasFile('image'),
                'file_size' => $request->file('image')?->getSize(),
                'file_mime' => $request->file('image')?->getMimeType(),
                'request_data' => $request->all(),
                'headers' => $request->headers->all(),
                'filesystem_disk' => config('filesystems.default'),
                'public_disk_driver' => config('filesystems.disks.public.driver'),
                'public_disk_root' => config('filesystems.disks.public.root'),
                'public_disk_url' => config('filesystems.disks.public.url'),
                'app_url' => config('app.url')
            ]);
            
            if ($request->hasFile('image')) {
                $file = $request->file('image');
                
                // Check if the file is valid
                if (!$file->isValid()) {
                    throw new \Exception('Uploaded file is not valid: ' . $file->getErrorMessage());
                }
                
                // Check if the storage directory exists and is writable
                $storageDir = storage_path('app/public/test');
                Log::info('Checking test storage directory', ['path' => $storageDir]);
                
                if (!file_exists($storageDir)) {
                    Log::info('Creating test storage directory', ['path' => $storageDir]);
                    if (!mkdir($storageDir, 0755, true)) {
                        throw new \Exception('Failed to create storage directory: ' . $storageDir);
                    }
                }
                
                // Check if directory is writable
                if (!is_writable($storageDir)) {
                    throw new \Exception('Storage directory is not writable: ' . $storageDir);
                }
                
                // Verify public storage symlink exists
                if (!file_exists(public_path('storage'))) {
                    Log::warning('Public storage symlink does not exist', [
                        'public_storage_path' => public_path('storage')
                    ]);
                    // Try to create it
                    \Illuminate\Support\Facades\Artisan::call('storage:link');
                    Log::info('Attempted to create storage symlink');
                }
                
                $path = $file->store('test', 'public');
                
                if (!$path) {
                    throw new \Exception('Failed to store image');
                }
                
                // Verify the file was actually stored
                if (!Storage::disk('public')->exists($path)) {
                    throw new \Exception('File was not stored properly');
                }
                
                Log::info('Test image stored successfully', [
                    'path' => $path,
                    'full_url' => Storage::disk('public')->url($path),
                    'exists' => Storage::disk('public')->exists($path),
                    'file_size' => $file->getSize(),
                    'file_mime' => $file->getMimeType(),
                    'storage_path' => storage_path('app/public/' . $path),
                    'file_exists_in_storage' => file_exists(storage_path('app/public/' . $path)),
                    'public_path' => public_path('storage/' . $path),
                    'file_exists_in_public' => file_exists(public_path('storage/' . $path))
                ]);

                return response()->json([
                    'success' => true,
                    'path' => $path,
                    'url' => Storage::disk('public')->url($path),
                    'size' => $file->getSize(),
                    'mime' => $file->getMimeType(),
                    'exists' => Storage::disk('public')->exists($path),
                    'storage_path' => storage_path('app/public/' . $path),
                    'file_exists_in_storage' => file_exists(storage_path('app/public/' . $path)),
                    'public_path' => public_path('storage/' . $path),
                    'file_exists_in_public' => file_exists(public_path('storage/' . $path))
                ]);
            }
            
            return response()->json(['success' => false, 'message' => 'No file uploaded']);
        } catch (\Exception $e) {
            Log::error('Test upload failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'file_exists' => $request->hasFile('image'),
                'file_valid' => $request->file('image') && $request->file('image')->isValid(),
                'storage_dir_exists' => file_exists(storage_path('app/public/test')),
                'storage_dir_writable' => is_writable(storage_path('app/public/test')),
                'public_storage_path' => public_path('storage'),
                'public_storage_exists' => file_exists(public_path('storage')),
                'filesystem_disk' => config('filesystems.default'),
                'public_disk_driver' => config('filesystems.disks.public.driver'),
                'public_disk_root' => config('filesystems.disks.public.root')
            ]);
            
            return response()->json([
                'success' => false, 
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'storage_dir_exists' => file_exists(storage_path('app/public/test')),
                'public_storage_exists' => file_exists(public_path('storage')),
                'filesystem_disk' => config('filesystems.default')
            ]);
        }
    }

    // /**
    //  * Delete the user's account.
    //  */
    // public function destroy(Request $request): RedirectResponse
    // {
    //     $request->validate([
    //         'password' => ['required', 'current_password'],
    //     ]);

    //     $user = $request->user();

    //     Auth::logout();

    //     $user->delete();

    //     $request->session()->invalidate();
    //     $request->session()->regenerateToken();

    //     return redirect('/');
    // }
}
