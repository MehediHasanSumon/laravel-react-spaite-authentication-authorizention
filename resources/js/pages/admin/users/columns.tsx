import ActionButton from '@/components/ActionButton';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useHasPermissions } from '@/lib/hasPermission';
import { toastError, toastSuccess } from '@/lib/libs';
import { router } from '@inertiajs/react';

export type TableItem = {
    id: number;
    name: string;
    email: string;
    status: number;
    email_verified_at: string | null;
    image: string | null;
    created_at: string;
    updated_at: string;
    roles: Array<{
        id: number;
        name: string;
        guard_name: string;
        created_at: string;
        updated_at: string;
        pivot: {
            model_type: string;
            model_id: number;
            role_id: number;
        };
    }>;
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
    const { canView, canUpdate, canDelete } = useHasPermissions('user');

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
            label: 'Name',
            sortable: true,
            render: (item: T) => (
                <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">ID: {item.id}</div>
                </div>
            ),
        },
        {
            key: 'email',
            label: 'Email',
            sortable: true,
            render: (item: T) => (
                <div className="flex items-center space-x-2">
                    <span className="font-medium">{item.email}</span>
                    {item.email_verified_at && (
                        <Badge variant="outline" className="text-xs">
                            ✓ Verified
                        </Badge>
                    )}
                </div>
            ),
        },
        {
            key: 'roles',
            label: 'Roles',
            sortable: false,
            render: (item: T) => (
                <div className="flex flex-wrap gap-1">
                    {item.roles.length > 0 ? (
                        item.roles.map((role) => (
                            <Badge key={role.id} variant="secondary" className="text-xs">
                                {role.name}
                            </Badge>
                        ))
                    ) : (
                        <span className="text-muted-foreground text-xs">No roles</span>
                    )}
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (item: T) => {
                const isActive = item.status === 1;
                return canUpdate ? (
                    <div className="flex items-center gap-3">
                        <Switch
                            className="cursor-pointer"
                            checked={isActive}
                            onCheckedChange={(checked) => {
                                router.put(
                                    route('admin.users.updatestatus', item.id),
                                    {
                                        status: checked ? 1 : 0,
                                    },
                                    {
                                        onSuccess: () => toastSuccess('Status updated successfully'),
                                        onError: (errors) => {
                                            Object.values(errors).forEach((error) => toastError(error));
                                        },
                                    },
                                );
                            }}
                        />
                        <Badge variant={isActive ? 'default' : 'outline'}>
                            {isActive ? 'Active' : 'Inactive'}
                        </Badge>
                    </div>
                ) : (
                    <Badge variant={isActive ? 'default' : 'outline'}>
                        {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                );
            },
        },
        {
            key: 'email_verified_at',
            label: 'Verification',
            sortable: true,
            render: (item: T) => {
                const isVerified = item.email_verified_at !== null;
                return canUpdate ? (
                    <div className="flex items-center gap-3">
                        <Switch
                            className="cursor-pointer"
                            checked={isVerified}
                            onCheckedChange={(checked) => {
                                router.put(
                                    route('admin.users.verifyuser', item.id),
                                    {
                                        email_verified: checked ? '1' : '0',
                                    },
                                    {
                                        onSuccess: () => toastSuccess('Verification status updated successfully'),
                                        onError: (errors) => {
                                            Object.values(errors).forEach((error) => toastError(error));
                                        },
                                    },
                                );
                            }}
                        />
                        <Badge variant={isVerified ? 'default' : 'outline'}>
                            {isVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                    </div>
                ) : (
                    <Badge variant={isVerified ? 'default' : 'outline'}>
                        {isVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                );
            },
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
