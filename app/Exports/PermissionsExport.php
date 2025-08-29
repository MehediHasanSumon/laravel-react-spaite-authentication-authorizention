<?php

namespace App\Exports;

use Carbon\Carbon;
use Spatie\Permission\Models\Permission;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;

class PermissionsExport implements FromQuery, WithHeadings, WithMapping
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Permission::query();

        // Apply search filter
        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('guard_name', 'LIKE', "%{$search}%")
                    ->orWhere('id', 'LIKE', "%{$search}%");
            });
        }

        // Apply guard name filter
        if (!empty($this->filters['guard_name'])) {
            $query->where('guard_name', $this->filters['guard_name']);
        }

        // Apply permission type filter
        if (!empty($this->filters['permission_type'])) {
            $type = $this->filters['permission_type'];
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

        // Apply date range filters
        if (!empty($this->filters['date_from'])) {
            $dateFrom = Carbon::parse($this->filters['date_from'])->startOfDay();
            $query->where('created_at', '>=', $dateFrom);
        }

        if (!empty($this->filters['date_to'])) {
            $dateTo = Carbon::parse($this->filters['date_to'])->endOfDay();
            $query->where('created_at', '<=', $dateTo);
        }

        // Apply sorting
        $sortField = $this->filters['sort_field'] ?? 'id';
        $sortDirection = $this->filters['sort_direction'] ?? 'desc';
        
        $allowedSortFields = ['id', 'name', 'guard_name', 'created_at', 'updated_at'];
        if (!in_array($sortField, $allowedSortFields)) {
            $sortField = 'id';
        }
        
        $allowedSortDirections = ['asc', 'desc'];
        if (!in_array($sortDirection, $allowedSortDirections)) {
            $sortDirection = 'desc';
        }

        return $query->orderBy($sortField, $sortDirection);
    }

    public function headings(): array
    {
        return [
            'ID',
            'Permission Name',
            'Guard Name',
            'Created At',
            'Updated At',
            'Used By Roles',
        ];
    }

    public function map($permission): array
    {
        return [
            $permission->id,
            $permission->name,
            $permission->guard_name,
            $permission->created_at->format('Y-m-d H:i:s'),
            $permission->updated_at->format('Y-m-d H:i:s'),
            $permission->roles()->count() > 0 ? 'Yes' : 'No',
        ];
    }
}
