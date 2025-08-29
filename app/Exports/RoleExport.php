<?php

namespace App\Exports;

use Spatie\Permission\Models\Role;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RoleExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Role::with('permissions');

        // Search filtering
        if (!empty($this->filters['search'])) {
            $query->where(function ($q) {
                $q->where('name', 'like', '%' . $this->filters['search'] . '%')
                    ->orWhere('guard_name', 'like', '%' . $this->filters['search'] . '%');
            });
        }

        // Guard name filtering
        if (!empty($this->filters['guard_name'])) {
            $query->where('guard_name', $this->filters['guard_name']);
        }

        // Permission count filtering
        if (!empty($this->filters['permission_count'])) {
            $permissionCount = $this->filters['permission_count'];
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
        if (!empty($this->filters['date_from'])) {
            $dateFrom = \Carbon\Carbon::parse($this->filters['date_from'])->startOfDay();
            $query->where('created_at', '>=', $dateFrom);
        }

        if (!empty($this->filters['date_to'])) {
            $dateTo = \Carbon\Carbon::parse($this->filters['date_to'])->endOfDay();
            $query->where('created_at', '<=', $dateTo);
        }

        return $query->orderBy('id', 'desc');
    }

    public function headings(): array
    {
        return [
            'ID',
            'Role Name',
            'Guard Name',
            'Permissions',
            'Created At',
            'Updated At'
        ];
    }

    public function map($role): array
    {
        return [
            $role->id,
            $role->name,
            $role->guard_name,
            $role->permissions->pluck('name')->implode(', '),
            $role->created_at->format('Y-m-d H:i:s'),
            $role->updated_at->format('Y-m-d H:i:s'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}
