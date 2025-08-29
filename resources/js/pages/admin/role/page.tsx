import CreateUpdateDialog from '@/components/CreateUpdateDialog';
import { AdvancedTable } from '@/components/AdvancedTable';
import { DeleteDialog } from '@/components/DeleteDialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ViewDialog } from '@/components/ViewDialog';
import AppLayout from '@/layouts/app-layout';
import { useHasPermissions } from '@/lib/hasPermission';
import { toastError } from '@/lib/libs';
import { BreadcrumbItem } from '@/types';
import { FlashMessage } from '@/types/error';
import { Head, router, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { getEnhancedColumns, TableItem } from './columns';

interface Role {
    id: string;
    name: string;
    guard_name: string;
    permissions?: Permission[];
    created_at: string;
    updated_at: string;
}

interface Permission {
    id: string;
    name: string;
}

interface RolesResponse {
    current_page: number;
    data: Role[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

interface RolesPageProps {
    roles: RolesResponse;
    permissions: Permission[];
    guardNames: string[];
    filterStats: Record<string, number>;
    roleUsage: Record<string, any>;
    filters: {
        search?: string;
        perPage?: number;
        page?: number;
        guard_name?: string;
        permission_count?: string;
        date_from?: string;
        date_to?: string;
        sort_field?: string;
        sort_direction?: string;
    };
    flash: FlashMessage;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Roles',
        href: '#',
    },
];

export default function UserRole({ roles, permissions, guardNames, filterStats, roleUsage, filters }: RolesPageProps) {
    const { canView, canCreate, canUpdate, canDelete } = useHasPermissions('role');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<Role | null>(null);
    const [selectedItems, setSelectedItems] = useState<Role[]>([]);
    const [selectedId, setSelectedId] = useState('');

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: currentItem?.name || '',
        permissions: currentItem?.permissions?.map((p) => p.id) || [],
    });

    if (!canView) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="User Role" />
                <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                        <p>You don't have permission to view roles</p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    const openAddModal = () => {
        setCurrentItem(null);
        reset();
        setIsAddEditModalOpen(true);
    };

    const openEditModal = (role: Role) => {
        setSelectedId(role.id);
        setCurrentItem(role);
        setData({
            name: role.name,
            permissions: role.permissions?.map((p) => p.id) || [],
        });
        setIsAddEditModalOpen(true);
    };

    const openViewModal = (role: Role) => {
        setCurrentItem(role);
        setIsViewModalOpen(true);
    };

    const openDeleteModal = (roles: Role[]) => {
        setSelectedItems(roles);
        setIsDeleteModalOpen(true);
    };

    const closeAllModals = () => {
        setIsAddEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setIsViewModalOpen(false);
        setCurrentItem(null);
        reset();
    };

    const handlePrint = () => {

        window.print();
    };

    const handleDownload = () => {
        const searchParams = new URLSearchParams();
        // Add all active filters to the export
        Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== '' && key !== 'page' && key !== 'perPage') {
                searchParams.append(key, String(value));
            }
        });
        const url = route('admin.roles.export') + '?' + searchParams.toString();
        window.location.href = url;
    };

    const handleDeleteSelected = (roles: Role[]) => {
        openDeleteModal(roles);
    };

    const confirmDelete = () => {
        setIsDeleting(true);
        const ids = selectedItems.map((item) => item.id);

        try {
            router.post(
                route('admin.roles.destroy'),
                { ids: ids },
                {
                    onSuccess: () => {
                        closeAllModals();
                    },
                    onError: (errors) => {
                        Object.values(errors).forEach((error) => toastError(error));
                    },
                },
            );
        } catch (error) {
            console.error('Error deleting items:', error);
            toastError('An unexpected error occurred');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (currentItem) {
            handleUpdate();
        } else {
            handleCreate();
        }
    };

    const handleCreate = () => {
        post(route('admin.roles.store'), {
            onSuccess: () => {
                closeAllModals();
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => toastError(error));
            },
        });
    };

    const handleUpdate = () => {
        put(route('admin.roles.update', selectedId), {
            onSuccess: () => {
                closeAllModals();
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => toastError(error));
            },
        });
    };

    const handlePermissionChange = (permissionId: string, isChecked: boolean) => {
        setData('permissions', isChecked ? [...data.permissions, permissionId] : data.permissions.filter((id) => id !== permissionId));
    };

    const columns = getEnhancedColumns({
        onEdit: canUpdate ? openEditModal : undefined,
        onDelete: canDelete ? (role: TableItem) => openDeleteModal([role]) : undefined,
        onView: openViewModal,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Role" />

            {canCreate && (
                <CreateUpdateDialog
                    isOpen={isAddEditModalOpen}
                    onOpenChange={setIsAddEditModalOpen}
                    title={currentItem ? 'Edit Role' : 'Add New Role'}
                    description={currentItem ? 'Update the role details below' : 'Fill in the details for the new role'}
                >
                    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Role Name</Label>
                            <Input
                                id="name"
                                required
                                autoFocus
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Enter role name"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label>Permissions</Label>
                            <div className="flex flex-wrap gap-4">
                                {permissions.map((permission) => (
                                    <div key={permission.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`permission-${permission.id}`}
                                            checked={data.permissions.includes(permission.id)}
                                            onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                                        />
                                        <Label htmlFor={`permission-${permission.id}`}>{permission.name}</Label>
                                    </div>
                                ))}
                            </div>
                            <InputError message={errors.permissions} />
                        </div>

                        <Button type="submit" className="mt-4" disabled={processing}>
                            {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            {currentItem ? 'Update Role' : 'Create Role'}
                        </Button>
                    </form>
                </CreateUpdateDialog>
            )}

            <DeleteDialog
                title="Delete Role"
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                itemCount={selectedItems.length}
                onCancel={closeAllModals}
                onConfirm={confirmDelete}
                isDeleting={isDeleting}
                description={`You are about to delete ${selectedItems.length} role(s). This action cannot be undone.`}
            />

            <ViewDialog
                isOpen={isViewModalOpen}
                onOpenChange={setIsViewModalOpen}
                title="Role Details"
                description="View detailed information about this role"
                onClose={closeAllModals}
                onPrint={canView ? handlePrint : undefined}
                onDownload={canView ? handleDownload : undefined}
                onDelete={canDelete && currentItem ? () => openDeleteModal([currentItem]) : undefined}
            >
                {currentItem && (
                    <table className="w-full border-collapse overflow-hidden rounded-lg text-sm shadow-sm">
                        <tbody>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="w-1/4 px-4 py-3 font-medium text-gray-500 dark:text-gray-400">ID</td>
                                <td className="px-4 py-3 font-medium">{currentItem.id}</td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Name</td>
                                <td className="px-4 py-3 font-medium">{currentItem.name}</td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Guard Name</td>
                                <td className="px-4 py-3 font-medium">
                                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        {currentItem.guard_name}
                                    </span>
                                </td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Permissions</td>
                                <td className="px-4 py-3 font-medium">
                                    {currentItem.permissions && currentItem.permissions.length > 0
                                        ? currentItem.permissions.map((permission) => (
                                              <span
                                                  key={permission.id}
                                                  className="mr-1 mb-1 inline-block rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-800 dark:bg-green-900 dark:text-green-200"
                                              >
                                                  {permission.name}
                                              </span>
                                          ))
                                        : 'No permissions assigned'}
                                </td>
                            </tr>
                            <tr>
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Created</td>
                                <td className="px-4 py-3 font-medium">{new Date(currentItem.created_at).toLocaleDateString()}</td>
                            </tr>
                        </tbody>
                    </table>
                )}
            </ViewDialog>

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <AdvancedTable
                    data={roles.data as TableItem[]}
                    columns={columns}
                    filters={[
                        {
                            key: 'guard_name',
                            label: 'Guard Name',
                            type: 'select',
                            options: guardNames.map(name => ({ value: name, label: name })),
                            placeholder: 'Filter by guard name'
                        },
                        {
                            key: 'permission_count',
                            label: 'Permission Count',
                            type: 'select',
                            options: [
                                { value: 'with_permissions', label: 'With Permissions' },
                                { value: 'without_permissions', label: 'Without Permissions' },
                                { value: 'many_permissions', label: 'Many Permissions (>5)' }
                            ],
                            placeholder: 'Filter by permission count'
                        },
                        {
                            key: 'date_from',
                            label: 'Created From',
                            type: 'date',
                            placeholder: 'Select start date'
                        },
                        {
                            key: 'date_to',
                            label: 'Created To',
                            type: 'date',
                            placeholder: 'Select end date'
                        }
                    ]}
                    currentFilters={filters}
                    onFiltersChange={(newFilters) => {
                        // Only reset page to 1 if actual filters changed (not pagination)
                        const hasFilterChange = (newFilters.search !== filters.search && newFilters.search !== '') || 
                                               newFilters.guard_name !== filters.guard_name || 
                                               newFilters.permission_count !== filters.permission_count || 
                                               newFilters.date_from !== filters.date_from || 
                                               newFilters.date_to !== filters.date_to;
                        
                        if (hasFilterChange) {
                            newFilters.page = 1;
                        } else {
                            // Preserve current page if no filters changed
                            newFilters.page = filters.page || 1;
                        }
                        
                        router.get(route('admin.roles.index'), newFilters, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onSort={(field, direction) => {
                        router.get(route('admin.roles.index'), {
                            ...filters,
                            sort_field: field,
                            sort_direction: direction,
                            page: 1
                        }, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    currentSort={{
                        field: filters.sort_field || 'id',
                        direction: (filters.sort_direction as 'asc' | 'desc') || 'desc'
                    }}
                    pagination={roles}
                    onPageChange={(page) => {
                        router.get(route('admin.roles.index'), {
                            ...filters,
                            page
                        }, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onPerPageChange={(perPage) => {
                        router.get(route('admin.roles.index'), {
                            ...filters,
                            perPage,
                            page: 1
                        }, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onAdd={canCreate ? openAddModal : undefined}
                    onDeleteSelected={canDelete ? handleDeleteSelected : undefined}
                    onExport={canView ? handleDownload : undefined}
                    onPrint={canView ? handlePrint : undefined}
                    addButtonText="Add Role"
                    searchPlaceholder="Search roles..."
                    selectable={canDelete}
                    selectedItems={selectedItems}
                    onSelectionChange={setSelectedItems}
                                         getItemId={(item) => item.id}
                     filterStats={filterStats}
                     title="Roles"
                />
            </div>
        </AppLayout>
    );
}
