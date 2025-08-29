import CreateUpdateDialog from '@/components/CreateUpdateDialog';
import { AdvancedTable } from '@/components/AdvancedTable';
import { DeleteDialog } from '@/components/DeleteDialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

interface Permission {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
}

interface PermissionsResponse {
    current_page: number;
    data: Permission[];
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

interface PermissionsPageProps {
    permissions: PermissionsResponse;
    guardNames: string[];
    filterStats: Record<string, number>;
    permissionUsage: Record<string, any>;
    filters: {
        search?: string;
        perPage?: number;
        page?: number;
        guard_name?: string;
        permission_type?: string;
        date_from?: string;
        date_to?: string;
        sort_field?: string;
        sort_direction?: string;
    };
    flash: FlashMessage;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Permissions',
        href: '#',
    },
];

export default function UserPermission({ permissions, guardNames, filterStats, permissionUsage, filters }: PermissionsPageProps) {
    const { canView, canCreate, canUpdate, canDelete } = useHasPermissions('permission');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<Permission | null>(null);
    const [selectedItems, setSelectedItems] = useState<Permission[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        guard_name: 'web',
    });

    if (!canView) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="User Permissions" />
                <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                        <p>You don't have permission to view permissions</p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    const openAddModal = () => {
        setCurrentItem(null);
        reset();
        setData({ name: '', guard_name: 'web' });
        setIsAddEditModalOpen(true);
    };

    const openEditModal = (permission: Permission) => {
        setSelectedId(permission.id);
        setCurrentItem(permission);
        setData({ name: permission.name, guard_name: permission.guard_name });
        setIsAddEditModalOpen(true);
    };

    const openViewModal = (permission: Permission) => {
        setCurrentItem(permission);
        setIsViewModalOpen(true);
    };

    const openDeleteModal = (permissions: Permission[]) => {
        setSelectedItems(permissions);
        setIsDeleteModalOpen(true);
    };

    const closeAllModals = () => {
        setIsAddEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setIsViewModalOpen(false);
        setCurrentItem(null);
        setSelectedItems([]);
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
        const url = route('admin.permissions.export') + '?' + searchParams.toString();
        window.location.href = url;
    };

    const handleDeleteSelected = (permissions: Permission[]) => {
        openDeleteModal(permissions);
    };

    const confirmDelete = () => {
        setIsDeleting(true);
        const ids = selectedItems.map((item) => item.id);
        try {
            router.post(
                route('admin.permissions.destroy'),
                { ids },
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
        post(route('admin.permissions.store'), {
            onSuccess: () => {
                closeAllModals();
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => toastError(error));
            },
        });
    };

    const handleUpdate = () => {
        if (!selectedId) return;

        put(route('admin.permissions.update', selectedId), {
            onSuccess: () => {
                closeAllModals();
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => toastError(error));
            },
        });
    };

    const columns = getEnhancedColumns({
        onEdit: canUpdate ? openEditModal : undefined,
        onDelete: canDelete ? (permission: TableItem) => openDeleteModal([permission]) : undefined,
        onView: openViewModal,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Permissions" />

            {canCreate && (
                <CreateUpdateDialog
                    isOpen={isAddEditModalOpen}
                    onOpenChange={setIsAddEditModalOpen}
                    title={currentItem ? 'Edit Permission' : 'Add New Permission'}
                    description={currentItem ? 'Update the permission details below' : 'Fill in the details for the new permission'}
                >
                    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Permission Name</Label>
                            <Input
                                id="name"
                                required
                                autoFocus
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Enter permission name (e.g., user.create, role.edit)"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="guard_name">Guard Name</Label>
                            <Select
                                value={data.guard_name}
                                onValueChange={(value) => setData('guard_name', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select guard name" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="web">Web</SelectItem>
                                    <SelectItem value="api">API</SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.guard_name} />
                        </div>

                        <Button type="submit" className="mt-4" disabled={processing}>
                            {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            {currentItem ? 'Update Permission' : 'Create Permission'}
                        </Button>
                    </form>
                </CreateUpdateDialog>
            )}

            <DeleteDialog
                title="Delete Permission"
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                itemCount={selectedItems.length}
                onCancel={closeAllModals}
                onConfirm={confirmDelete}
                isDeleting={isDeleting}
                description={`You are about to delete ${selectedItems.length} permission(s). This action cannot be undone.`}
            />

            <ViewDialog
                isOpen={isViewModalOpen}
                onOpenChange={setIsViewModalOpen}
                title="Permission Details"
                description="View detailed information about this permission"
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
                    data={permissions.data as TableItem[]}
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
                            key: 'permission_type',
                            label: 'Permission Type',
                            type: 'select',
                            options: [
                                { value: 'user', label: 'User Permissions' },
                                { value: 'role', label: 'Role Permissions' },
                                { value: 'permission', label: 'Permission Permissions' },
                                { value: 'admin', label: 'Admin Permissions' },
                                { value: 'other', label: 'Other Permissions' }
                            ],
                            placeholder: 'Filter by permission type'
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
                                               newFilters.permission_type !== filters.permission_type || 
                                               newFilters.date_from !== filters.date_from || 
                                               newFilters.date_to !== filters.date_to;
                        
                        if (hasFilterChange) {
                            newFilters.page = 1;
                        } else {
                            // Preserve current page if no filters changed
                            newFilters.page = filters.page || 1;
                        }
                        
                        router.get(route('admin.permissions.index'), newFilters, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onSort={(field, direction) => {
                        router.get(route('admin.permissions.index'), {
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
                    pagination={permissions}
                    onPageChange={(page) => {
                        router.get(route('admin.permissions.index'), {
                            ...filters,
                            page
                        }, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onPerPageChange={(perPage) => {
                        router.get(route('admin.permissions.index'), {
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
                    addButtonText="Add Permission"
                    searchPlaceholder="Search permissions..."
                                                              selectable={canDelete}
                     selectedItems={selectedItems}
                     onSelectionChange={setSelectedItems}
                     getItemId={(item) => item.id}
                     filterStats={filterStats}
                     title="Permissions"
                />
            </div>
        </AppLayout>
    );
}
