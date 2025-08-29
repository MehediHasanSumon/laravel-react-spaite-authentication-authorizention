<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Exports\UserExport;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use App\Http\Controllers\Controller;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;
use Carbon\Carbon;

class UserController extends Controller implements HasMiddleware
{

    public static function middleware(): array
    {
        return [
            new Middleware('permission:view-user', only: ['index']),
            new Middleware('permission:update-user', only: ['update', 'updateStatus', 'verifyUser']),
            new Middleware('permission:create-user', only: ['create', 'store']),
            new Middleware('permission:delete-user', only: ['destroy']),
        ];
    }

    public function index(Request $request)
    {
        try {
            $query = User::with('roles');

            // Advanced search functionality
            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('email', 'LIKE', "%{$search}%")
                        ->orWhere('id', 'LIKE', "%{$search}%");
                });
            }

            // Role filtering
            if ($request->has('role') && !empty($request->role)) {
                $role = $request->role;
                $query->whereHas('roles', function ($q) use ($role) {
                    $q->where('name', $role);
                });
            }

            // Status filtering
            if ($request->has('status') && $request->status !== '') {
                $query->where('status', $request->status);
            }

            // Email verification filtering
            if ($request->has('email_verified') && $request->email_verified !== '') {
                if ($request->email_verified == '1') {
                    $query->whereNotNull('email_verified_at');
                } else {
                    $query->whereNull('email_verified_at');
                }
            }

            // Date range filtering
            if ($request->has('date_from') && !empty($request->date_from)) {
                $dateFrom = Carbon::parse($request->date_from)->startOfDay();
                $query->where('created_at', '>=', $dateFrom);
            }

            if ($request->has('date_to') && !empty($request->date_to)) {
                $dateTo = Carbon::parse($request->date_to)->endOfDay();
                $query->where('created_at', '<=', $dateTo);
            }

            // Sorting
            $sortField = $request->input('sort_field', 'id');
            $sortDirection = $request->input('sort_direction', 'desc');
            
            // Validate sort fields to prevent SQL injection
            $allowedSortFields = ['id', 'name', 'email', 'status', 'created_at', 'updated_at'];
            if (!in_array($sortField, $allowedSortFields)) {
                $sortField = 'id';
            }
            
            $allowedSortDirections = ['asc', 'desc'];
            if (!in_array($sortDirection, $allowedSortDirections)) {
                $sortDirection = 'desc';
            }

            $query->orderBy($sortField, $sortDirection);

            // Pagination
            $perPage = $request->input('perPage', 10);
            $perPage = min(max($perPage, 5), 100); // Limit perPage between 5 and 100
            
            $users = $query->paginate($perPage);
            $roles = Role::all();

            // Get unique role names for filter dropdown
            $roleNames = Role::pluck('name')->toArray();

            // Get filter statistics
            $filterStats = [
                'total' => User::count(),
                'active' => User::where('status', 1)->count(),
                'inactive' => User::where('status', 0)->count(),
                'verified' => User::whereNotNull('email_verified_at')->count(),
                'unverified' => User::whereNull('email_verified_at')->count(),
            ];

            return Inertia::render('admin/users/page', [
                'users' => $users,
                'roles' => $roles,
                'roleNames' => $roleNames,
                'filterStats' => $filterStats,
                'filters' => $request->only([
                    'search', 
                    'perPage', 
                    'page', 
                    'role', 
                    'status', 
                    'email_verified', 
                    'date_from', 
                    'date_to',
                    'sort_field',
                    'sort_direction'
                ]),
            ]);
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error getting users: ' . $th->getMessage());
        }
    }

    public function export(Request $request)
    {
        try {
            return Excel::download(
                new UserExport($request->all()),
                'users-' . now()->format('Y-m-d') . '.xlsx'
            );
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error downloading users');
        }
    }

    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'status' => 'required|in:0,1',
                'email_verified' => 'required|in:0,1',
            ]);

            if ($validator->fails()) {
                return redirect()->back()->withErrors($validator)->withInput();
            }


            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => bcrypt($request->password),
                'status' => $request->status,
                'email_verified_at' => $request->email_verified == "1" ? now() : null,
            ]);

            $user->syncRoles($request->roles);

            return redirect()->back()->with('success', 'User created successfully.');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error creating user');
        }
    }

    public function update(Request $request, $id)
    {

        try {
            $user = User::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
                'password' => 'nullable|string|min:8|confirmed',
                'status' => 'required|in:0,1',
                'email_verified' => 'required|in:0,1',
            ]);

            if ($validator->fails()) {
                return redirect()->back()->withErrors($validator)->withInput();
            }

            $user->name = $request->name;
            $user->email = $request->email;
            $user->status = $request->status;
            $user->email_verified_at = $request->email_verified == "1" ? now() : null;

            if ($request->password) {
                $user->password = bcrypt($request->password);
            }
            $user->syncRoles($request->roles);

            $user->save();

            return redirect()->back()->with('success', 'User updated successfully.');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error updating user');
        }
    }

    public function updateStatus(Request $request, $id)
    {
        try {
            $request->validate([
                'status' => 'required|in:0,1',
            ]);

            $user = User::findOrFail($id);
            $user->status = $request->status;
            $user->save();

            return redirect()->back()->with('success', 'User status updated successfully.');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error updating user status. Please try again.');
        }
    }

    public function verifyUser(Request $request, $id)
    {
        try {
            $request->validate([
                'email_verified' => 'required|in:0,1',
            ]);

            $user = User::findOrFail($id);
            $user->email_verified_at = $request->email_verified == "1" ? now() : null;
            $user->save();

            return redirect()->back()->with('success', 'User email verification updated successfully.');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error updating user verification');
        }
    }

    public function destroy(Request $request)
    {
        try {
            $request->validate([
                'ids' => 'required|array',
                'ids.*' => 'exists:users,id',
            ]);

            $users = User::whereIn('id', $request->ids)->get();

            foreach ($users as $user) {
                if ($user->image) {
                    Storage::disk('public')->delete($user->image);
                }
            }

            User::whereIn('id', $request->ids)->delete();

            return redirect()->back()->with('success', 'Users deleted successfully');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error deleting users');
        }
    }
}
