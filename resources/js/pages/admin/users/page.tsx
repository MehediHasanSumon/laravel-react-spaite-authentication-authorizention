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
}

interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    status: number;
    image: string | null;
    created_at: string;
    updated_at: string;
    roles: Role[];
}

interface UsersResponse {
    current_page: number;
    data: User[];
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

interface RoleOption {
    id: number;
    name: string;
}

interface UsersPageProps {
    users: UsersResponse;
    roles: RoleOption[];
    roleNames: string[];
    filterStats: Record<string, number>;
    filters: {
        search?: string;
        perPage?: number;
        page?: number;
        role?: string;
        status?: string;
        email_verified?: string;
        date_from?: string;
        date_to?: string;
        sort_field?: string;
        sort_direction?: string;
    };
    flash: FlashMessage;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users',
        href: '#',
    },
];

export default function UsersPage({ users, roles, roleNames, filterStats, filters }: UsersPageProps) {
    const { canView, canCreate, canUpdate, canDelete } = useHasPermissions('user');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<User | null>(null);
    const [selectedItems, setSelectedItems] = useState<User[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        email: '',
        roles: [] as string[],
        status: 1,
        email_verified: 1,
        password: '',
        password_confirmation: '',
    });

    if (!canView) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="User Management" />
                <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                        <p>You don't have permission to view users</p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Modal handlers
    const openAddModal = () => {
        setCurrentItem(null);
        reset();
        setData({
            name: '',
            email: '',
            roles: [],
            status: 1,
            email_verified: 1,
            password: '',
            password_confirmation: '',
        });
        setIsAddEditModalOpen(true);
    };

    const openEditModal = (user: User) => {
        setSelectedId(user.id);
        setCurrentItem(user);
        setData({
            name: user.name,
            email: user.email,
            roles: user.roles.map((role) => role.name),
            status: user.status,
            email_verified: user.email_verified_at ? 1 : 0,
            password: '',
            password_confirmation: '',
        });
        setIsAddEditModalOpen(true);
    };

    const openViewModal = (user: User) => {
        setCurrentItem(user);
        setIsViewModalOpen(true);
    };

    const openDeleteModal = (users: User[]) => {
        setSelectedItems(users);
        setIsDeleteModalOpen(true);
    };

    const closeAllModals = () => {
        setIsAddEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setIsViewModalOpen(false);
        setCurrentItem(null);
        reset();
    };

    // Action handlers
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
        const url = route('admin.users.export') + '?' + searchParams.toString();
        window.location.href = url;
    };

    const handleDeleteSelected = (users: User[]) => {
        openDeleteModal(users);
    };

    const confirmDelete = () => {
        setIsDeleting(true);
        const ids = selectedItems.map((item) => item.id);
        try {
            router.post(
                route('admin.users.destroy'),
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
        post(route('admin.users.store'), {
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

        put(route('admin.users.update', selectedId), {
            onSuccess: () => {
                closeAllModals();
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => toastError(error));
            },
        });
    };

    // Handle role selection (multiple roles)
    const handleRoleChange = (roleName: string, checked: boolean) => {
        if (checked) {
            setData('roles', [...data.roles, roleName]);
        } else {
            setData(
                'roles',
                data.roles.filter((role) => role !== roleName),
            );
        }
    };

    const columns = getEnhancedColumns({
        onEdit: canUpdate ? openEditModal : undefined,
        onDelete: canDelete ? (user: TableItem) => openDeleteModal([user]) : undefined,
        onView: openViewModal,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management" />

            {canCreate && (
                <CreateUpdateDialog
                    isOpen={isAddEditModalOpen}
                    onOpenChange={setIsAddEditModalOpen}
                    title={currentItem ? 'Edit User' : 'Add New User'}
                    description={currentItem ? 'Update the user details below' : 'Fill in the details for the new user'}
                >
                    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                required
                                autoFocus
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Enter user name"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="Enter user email"
                            />
                            <InputError message={errors.email} />
                        </div>

                        {!currentItem && (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        required
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Enter password"
                                    />
                                    <InputError message={errors.password} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password_confirmation">Confirm Password</Label>
                                    <Input
                                        id="password_confirmation"
                                        type="password"
                                        required
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        placeholder="Confirm password"
                                    />
                                    <InputError message={errors.password_confirmation} />
                                </div>
                            </>
                        )}

                        <div className="grid gap-2">
                            <Label>Roles</Label>
                            <div className="flex flex-wrap gap-4">
                                {roles.map((role) => (
                                    <div key={role.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`role-${role.id}`}
                                            checked={data.roles.includes(role.name)}
                                            onCheckedChange={(checked) => handleRoleChange(role.name, checked as boolean)}
                                        />
                                        <Label htmlFor={`role-${role.id}`}>{role.name}</Label>
                                    </div>
                                ))}
                            </div>
                            <InputError message={errors.roles} />
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <Checkbox id="status" checked={data.status === 1} onCheckedChange={(checked) => setData('status', checked ? 1 : 0)} />
                                <Label htmlFor="status">Active</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="email_verified"
                                    checked={data.email_verified === 1}
                                    onCheckedChange={(checked) => setData('email_verified', checked ? 1 : 0)}
                                />
                                <Label htmlFor="email_verified">Verified</Label>
                            </div>
                        </div>

                        <Button type="submit" className="mt-4" disabled={processing}>
                            {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            {currentItem ? 'Update User' : 'Create User'}
                        </Button>
                    </form>
                </CreateUpdateDialog>
            )}

            <DeleteDialog
                title="Delete User"
                isOpen={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                itemCount={selectedItems.length}
                onCancel={closeAllModals}
                onConfirm={confirmDelete}
                isDeleting={isDeleting}
                description={`You are about to delete ${selectedItems.length} user(s). This action cannot be undone.`}
            />

            <ViewDialog
                isOpen={isViewModalOpen}
                onOpenChange={setIsViewModalOpen}
                title="User Details"
                description="View detailed information about this user"
                onClose={closeAllModals}
                onPrint={canView ? handlePrint : undefined}
                onDownload={canView ? handleDownload : undefined}
                onDelete={canDelete && currentItem ? () => openDeleteModal([currentItem]) : undefined}
            >
                {currentItem && (
                    <table className="w-full border-collapse overflow-hidden rounded-lg text-sm shadow-sm">
                        <tbody>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="w-1/4 px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Name</td>
                                <td className="px-4 py-3 font-medium">{currentItem.name}</td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Email</td>
                                <td className="px-4 py-3 font-medium">{currentItem.email}</td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Roles</td>
                                <td className="px-4 py-3 font-medium">
                                    {currentItem.roles.length > 0
                                        ? currentItem.roles.map((role) => (
                                              <span
                                                  key={role.id}
                                                  className="mr-1 mb-1 inline-block rounded-full bg-blue-100 px-2.5 py-1 text-xs text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                              >
                                                  {role.name}
                                              </span>
                                          ))
                                        : 'No roles assigned'}
                                </td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Status</td>
                                <td className="px-4 py-3 font-medium">
                                    <span
                                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                            currentItem.status === 1
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                        }`}
                                    >
                                        {currentItem.status === 1 ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                            </tr>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td className="px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Email Verified</td>
                                <td className="px-4 py-3 font-medium">
                                    <span
                                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                                            currentItem.email_verified_at
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                        }`}
                                    >
                                        {currentItem.email_verified_at ? 'Verified' : 'Unverified'}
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
                    data={users.data as TableItem[]}
                    columns={columns}
                    filters={[
                        {
                            key: 'role',
                            label: 'Role',
                            type: 'select',
                            options: roleNames.map(name => ({ value: name, label: name })),
                            placeholder: 'Filter by role'
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            type: 'boolean',
                            placeholder: 'Filter by status'
                        },
                        {
                            key: 'email_verified',
                            label: 'Email Verification',
                            type: 'boolean',
                            placeholder: 'Filter by verification status'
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
                                               newFilters.role !== filters.role || 
                                               newFilters.status !== filters.status || 
                                               newFilters.email_verified !== filters.email_verified || 
                                               newFilters.date_from !== filters.date_from || 
                                               newFilters.date_to !== filters.date_to;
                        
                        if (hasFilterChange) {
                            newFilters.page = 1;
                        } else {
                            // Preserve current page if no filters changed
                            newFilters.page = filters.page || 1;
                        }
                        
                        router.get(route('admin.users.index'), newFilters, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onSort={(field, direction) => {
                        router.get(route('admin.users.index'), {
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
                    pagination={users}
                    onPageChange={(page) => {
                        router.get(route('admin.users.index'), {
                            ...filters,
                            page
                        }, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                    onPerPageChange={(perPage) => {
                        router.get(route('admin.users.index'), {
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
                    addButtonText="Add User"
                    searchPlaceholder="Search users..."
                    selectable={canDelete}
                    selectedItems={selectedItems}
                    onSelectionChange={setSelectedItems}
                                         getItemId={(item) => item.id}
                     filterStats={filterStats}
                     title="Users"
                />
            </div>
        </AppLayout>
    );
}
