<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use Illuminate\Http\Request;
use Carbon\Carbon;
use App\Exports\PermissionsExport;
use App\Http\Controllers\Controller;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class PermissionController extends Controller implements HasMiddleware
{

    public static function middleware(): array
    {
        return [
            new Middleware('permission:view-permission', only: ['index', 'export']),
            new Middleware('permission:update-permission', only: ['update']),
            new Middleware('permission:create-permission', only: ['store']),
            new Middleware('permission:delete-permission', only: ['destroy']),
        ];
    }

    public function index(Request $request)
    {
        try {
            $query = Permission::query();

            // Advanced search functionality
            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('guard_name', 'LIKE', "%{$search}%")
                        ->orWhere('id', 'LIKE', "%{$search}%");
                });
            }

            // Guard name filtering
            if ($request->has('guard_name') && !empty($request->guard_name)) {
                $query->where('guard_name', $request->guard_name);
            }

            // Permission type filtering (based on name patterns)
            if ($request->has('permission_type') && !empty($request->permission_type)) {
                $type = $request->permission_type;
                switch ($type) {
                    case 'user':
                        $query->where('name', 'LIKE', 'user%');
                        break;
                    case 'role':
                        $query->where('name', 'LIKE', 'role%');
                        break;
                    case 'permission':
                        $query->where('name', 'LIKE', 'permission%');
                        break;
                    case 'admin':
                        $query->where('name', 'LIKE', 'admin%');
                        break;
                    case 'other':
                        $query->whereNotIn('name', function($q) {
                            $q->select('name')
                              ->from('permissions')
                              ->where('name', 'LIKE', 'user%')
                              ->orWhere('name', 'LIKE', 'role%')
                              ->orWhere('name', 'LIKE', 'permission%')
                              ->orWhere('name', 'LIKE', 'admin%');
                        });
                        break;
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
            $allowedSortFields = ['id', 'name', 'guard_name', 'created_at', 'updated_at'];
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
            
            $permissions = $query->paginate($perPage);

            // Get unique guard names for filter dropdown
            $guardNames = Permission::distinct()->pluck('guard_name')->toArray();

            // Get filter statistics
            $filterStats = [
                'total' => Permission::count(),
                'web' => Permission::where('guard_name', 'web')->count(),
                'api' => Permission::where('guard_name', 'api')->count(),
                'user_permissions' => Permission::where('name', 'LIKE', 'user%')->count(),
                'role_permissions' => Permission::where('name', 'LIKE', 'role%')->count(),
                'admin_permissions' => Permission::where('name', 'LIKE', 'admin%')->count(),
                'permission_permissions' => Permission::where('name', 'LIKE', 'permission%')->count(),
                'other_permissions' => Permission::whereNotIn('name', function($q) {
                    $q->select('name')
                      ->from('permissions')
                      ->where('name', 'LIKE', 'user%')
                      ->orWhere('name', 'LIKE', 'role%')
                      ->orWhere('name', 'LIKE', 'permission%')
                      ->orWhere('name', 'LIKE', 'admin%');
                })->count(),
            ];

            // Get permission usage statistics
            $permissionUsage = [];
            foreach ($guardNames as $guard) {
                $permissionUsage[$guard] = [
                    'total' => Permission::where('guard_name', $guard)->count(),
                    'used_by_roles' => Permission::where('guard_name', $guard)
                        ->whereHas('roles')
                        ->count(),
                    'unused' => Permission::where('guard_name', $guard)
                        ->whereDoesntHave('roles')
                        ->count(),
                ];
            }

            return Inertia::render('admin/permission/page', [
                'permissions' => $permissions,
                'guardNames' => $guardNames,
                'filterStats' => $filterStats,
                'permissionUsage' => $permissionUsage,
                'filters' => $request->only([
                    'search', 
                    'perPage', 
                    'page', 
                    'guard_name', 
                    'permission_type',
                    'date_from', 
                    'date_to',
                    'sort_field',
                    'sort_direction'
                ]),
            ]);
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error getting permissions: ' . $th->getMessage());
        }
    }

    public function export(Request $request)
    {
        try {
            return Excel::download(
                new PermissionsExport($request->all()),
                'permissions-' . now()->format('Y-m-d') . '.xlsx'
            );
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error downloading permissions');
        }
    }

    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255|unique:permissions,name',
                'guard_name' => 'nullable|string|max:255',
            ]);

            $guardName = $request->guard_name ?? 'web';
            
            Permission::create([
                'name' => $request->name,
                'guard_name' => $guardName,
            ]);

            return redirect()->back()->with('success', 'Permission created successfully');
        } catch (\Exception $e) {
            if (str_contains($e->getMessage(), 'Duplicate entry')) {
                return redirect()->back()->with('error', 'Permission already exists');
            }
            return redirect()->back()->with('error', 'Error creating permission: ' . $e->getMessage());
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $permission = Permission::findOrFail($id);

            $request->validate([
                'name' => 'required|string|max:255|unique:permissions,name,' . $permission->id,
                'guard_name' => 'nullable|string|max:255',
            ]);

            $permission->name = $request->name;
            if ($request->has('guard_name')) {
                $permission->guard_name = $request->guard_name;
            }
            $permission->save();

            return redirect()->back()->with('success', 'Permission updated successfully');
        } catch (\Exception $e) {
            if (str_contains($e->getMessage(), 'Duplicate entry')) {
                return redirect()->back()->with('error', 'Permission name already exists');
            }
            return redirect()->back()->with('error', 'Error updating permission: ' . $e->getMessage());
        }
    }

    public function destroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:permissions,id',
        ]);

        try {
            $deletedCount = 0;
            foreach ($request->ids as $id) {
                $permission = Permission::find($id);
                if ($permission) {
                    // Check if permission is being used by any roles
                    if ($permission->roles()->count() > 0) {
                        return redirect()->back()->with('error', "Permission '{$permission->name}' cannot be deleted as it is assigned to roles");
                    }
                    
                    $permission->delete();
                    $deletedCount++;
                }
            }

            if ($deletedCount === 1) {
                return redirect()->back()->with('success', 'Permission deleted successfully');
            } else {
                return redirect()->back()->with('success', "{$deletedCount} permissions deleted successfully");
            }
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error deleting permissions: ' . $e->getMessage());
        }
    }
}
