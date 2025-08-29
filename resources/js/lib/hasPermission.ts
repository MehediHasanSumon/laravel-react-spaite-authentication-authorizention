import { type PageProps } from '@/types/inertia';
import { usePage } from '@inertiajs/react';

type PermissionsResult = {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canView: boolean;
};

export function useHasPermissions(model: string): PermissionsResult {
    const { auth } = usePage<PageProps>().props;

    const normalize = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

    const normalizedModel = normalize(model);

    const permissions = auth?.permissions || [];

    return {
        canCreate: permissions.includes(`create-${normalizedModel}`),
        canUpdate: permissions.includes(`update-${normalizedModel}`),
        canDelete: permissions.includes(`delete-${normalizedModel}`),
        canView: permissions.includes(`view-${normalizedModel}`),
    };
}
