import ActionButton from '@/components/ActionButton';
import { Badge } from '@/components/ui/badge';
import { useHasPermissions } from '@/lib/hasPermission';

export type TableItem = {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
};

export const getEnhancedColumns = <T extends TableItem>(options?: {
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
    onView?: (item: T) => void;
}): Array<{
    key: string;
    label: string;
    sortable: boolean;
    render?: (item: T) => React.ReactNode;
}> => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { canView, canUpdate, canDelete } = useHasPermissions('permission');

    return [
        {
            key: 'id',
            label: 'ID',
            sortable: true,
            render: (item: T) => (
                <span className="font-mono text-sm text-muted-foreground">#{item.id}</span>
            ),
        },
        {
            key: 'name',
            label: 'Permission Name',
            sortable: true,
            render: (item: T) => (
                <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">ID: {item.id}</div>
                </div>
            ),
        },
        {
            key: 'guard_name',
            label: 'Guard Name',
            sortable: true,
            render: (item: T) => (
                <Badge variant={item.guard_name === 'web' ? 'default' : 'secondary'}>
                    {item.guard_name}
                </Badge>
            ),
        },
        {
            key: 'created_at',
            label: 'Created',
            sortable: true,
            render: (item: T) => (
                <div className="text-sm">
                    <div className="font-medium">
                        {new Date(item.created_at).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {new Date(item.created_at).toLocaleTimeString()}
                    </div>
                </div>
            ),
        },
        {
            key: 'updated_at',
            label: 'Updated',
            sortable: true,
            render: (item: T) => (
                <div className="text-sm">
                    <div className="font-medium">
                        {new Date(item.updated_at).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {new Date(item.updated_at).toLocaleTimeString()}
                    </div>
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            sortable: false,
            render: (item: T) => (
                <div className="flex gap-1">
                    {options?.onView && canView && (
                        <ActionButton variant="view" onClick={() => options.onView?.(item)} size="sm" />
                    )}
                    {options?.onEdit && canUpdate && (
                        <ActionButton variant="edit" onClick={() => options.onEdit?.(item)} size="sm" />
                    )}
                    {options?.onDelete && canDelete && (
                        <ActionButton variant="delete" onClick={() => options.onDelete?.(item)} size="sm" />
                    )}
                </div>
            ),
        },
    ];
};