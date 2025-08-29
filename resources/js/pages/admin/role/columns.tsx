import ActionButton from '@/components/ActionButton';
import { Badge } from '@/components/ui/badge';
import { useHasPermissions } from '@/lib/hasPermission';

export interface TableItem {
    id: string;
    name: string;
    guard_name: string;
    permissions: {
        id: string;
        name: string;
        guard_name: string;
    }[];
    created_at: string;
    updated_at: string;
}

export const getEnhancedColumns = (options?: {
    onEdit?: (item: TableItem) => void;
    onDelete?: (item: TableItem) => void;
    onView?: (item: TableItem) => void;
}) => {
    const { canUpdate, canDelete } = useHasPermissions('role');
    
    return [
        {
            key: 'id',
            label: 'ID',
            sortable: true,
            render: (item: TableItem) => <span>{item.id}</span>
        },
        {
            key: 'name',
            label: 'Role Name',
            sortable: true,
            render: (item: TableItem) => <span className="font-medium">{item.name}</span>
        },
        {
            key: 'guard_name',
            label: 'Guard Name',
            sortable: true,
            render: (item: TableItem) => (
                <Badge variant="outline" className="text-xs">
                    {item.guard_name}
                </Badge>
            )
        },
        {
            key: 'permissions',
            label: 'Permissions',
            sortable: false,
            render: (item: TableItem) => {
                const permissions = item.permissions;
                return (
                    <div className="flex flex-wrap gap-1">
                        {permissions.length > 0 ? (
                            permissions.map((permission) => (
                                <Badge key={permission.id} variant="secondary" className="text-xs">
                                    {permission.name}
                                </Badge>
                            ))
                        ) : (
                            <span className="text-muted-foreground text-xs">No permissions</span>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'created_at',
            label: 'Created',
            sortable: true,
            render: (item: TableItem) => (
                <span className="text-sm text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                </span>
            )
        },
        {
            key: 'updated_at',
            label: 'Updated',
            sortable: true,
            render: (item: TableItem) => (
                <span className="text-sm text-muted-foreground">
                    {new Date(item.updated_at).toLocaleDateString()}
                </span>
            )
        },
        {
            key: 'actions',
            label: 'Actions',
            sortable: false,
            render: (item: TableItem) => (
                <div className="flex gap-1">
                    {options?.onView && (
                        <ActionButton 
                            variant="view" 
                            onClick={() => options.onView?.(item)} 
                            size="sm" 
                        />
                    )}
                    {options?.onEdit && canUpdate && (
                        <ActionButton 
                            variant="edit" 
                            onClick={() => options.onEdit?.(item)} 
                            size="sm" 
                        />
                    )}
                    {options?.onDelete && canDelete && (
                        <ActionButton 
                            variant="delete" 
                            onClick={() => options.onDelete?.(item)} 
                            size="sm" 
                        />
                    )}
                </div>
            )
        }
    ];
};
