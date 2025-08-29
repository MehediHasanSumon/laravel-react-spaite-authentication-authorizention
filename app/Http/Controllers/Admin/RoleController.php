<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use App\Exports\RoleExport;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use App\Http\Controllers\Controller;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Permission\Models\Permission;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class RoleController extends Controller implements HasMiddleware
{

    public static function middleware(): array
    {
        return [
            new Middleware('permission:view-role', only: ['index', 'export']),
            new Middleware('permission:update-role', only: ['update']),
            new Middleware('permission:create-role', only: ['store']),
            new Middleware('permission:delete-role', only: ['destroy']),
        ];
    }


    public function index(Request $request)
    {
        try {
            $query = Role::with('permissions');

            // Search filtering
            if ($request->has('search') && !empty($request->search)) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('guard_name', 'LIKE', "%{$search}%");
                });
            }

            // Guard name filtering
            if ($request->has('guard_name') && !empty($request->guard_name)) {
                $query->where('guard_name', $request->guard_name);
            }

            // Permission count filtering
            if ($request->has('permission_count') && !empty($request->permission_count)) {
                $permissionCount = $request->permission_count;
                $query->withCount('permissions');
                
                switch ($permissionCount) {
                    case 'with_permissions':
                        $query->having('permissions_count', '>', 0);
                        break;
                    case 'without_permissions':
                        $query->having('permissions_count', '=', 0);
                        break;
                    case 'many_permissions':
                        $query->having('permissions_count', '>', 5);
                        break;
                }
            }

            // Date range filtering
            if ($request->has('date_from') && !empty($request->date_from)) {
                $dateFrom = \Carbon\Carbon::parse($request->date_from)->startOfDay();
                $query->where('created_at', '>=', $dateFrom);
            }

            if ($request->has('date_to') && !empty($request->date_to)) {
                $dateTo = \Carbon\Carbon::parse($request->date_to)->endOfDay();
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
            
            $roles = $query->paginate($perPage);
            $permissions = Permission::all();

            // Get unique guard names for filter dropdown
            $guardNames = Role::distinct()->pluck('guard_name')->toArray();

            // Get filter statistics
            $filterStats = [
                'total' => Role::count(),
                'with_permissions' => Role::has('permissions')->count(),
                'without_permissions' => Role::doesntHave('permissions')->count(),
                'web_guard' => Role::where('guard_name', 'web')->count(),
                'api_guard' => Role::where('guard_name', 'api')->count(),
            ];

            // Get role usage statistics
            $roleUsage = [
                'total' => Role::count(),
                'used_by_users' => Role::withCount('users')->get()->sum('users_count'),
                'unused' => Role::doesntHave('users')->count(),
            ];

            return Inertia::render('admin/role/page', [
                'roles' => $roles,
                'permissions' => $permissions,
                'guardNames' => $guardNames,
                'filterStats' => $filterStats,
                'roleUsage' => $roleUsage,
                'filters' => $request->only([
                    'search', 
                    'perPage', 
                    'page', 
                    'guard_name', 
                    'permission_count', 
                    'date_from', 
                    'date_to',
                    'sort_field',
                    'sort_direction'
                ]),
            ]);
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error getting role');
        }
    }



    public function export(Request $request)
    {
        try {
            return Excel::download(
                new RoleExport($request->all()),
                'roles-' . now()->format('Y-m-d') . '.xlsx'
            );
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error download role');
        }
    }


    public function store(Request $request)
    {

        try {
            $request->validate([
                'name' => 'required|unique:roles,name',
                'permissions' => 'array',
            ]);

            $role = Role::create(['name' => $request->name]);
            $role->syncPermissions(Permission::whereIn('id', $request->permissions)->pluck('name')->toArray());

            return redirect()->back()->with('success', 'Role created successfully');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error creating role');
        }
    }



    public function update(Request $request, $id)
    {
        try {
            $role = Role::findOrFail($id);

            $request->validate([
                'name' => 'required|unique:roles,name,' . $role->id,
                'permissions' => 'array',
            ]);

            $role->name = $request->name;
            $role->save();
            $role->syncPermissions(Permission::whereIn('id', $request->permissions)->pluck('name')->toArray());

            return redirect()->back()->with('success', 'Role updated successfully.');
        } catch (\Throwable $th) {
            return redirect()->back()->with('error', 'Error updating role');
        }
    }

    public function destroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
        ]);

        try {
            foreach ($request->ids as $id) {
                $role = Role::find($id);
                if ($role) {
                    $role->delete();
                }
            }

            return redirect()->back()->with('success', 'Roles deleted successfully');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error deleting roles');
        }
    }
}
