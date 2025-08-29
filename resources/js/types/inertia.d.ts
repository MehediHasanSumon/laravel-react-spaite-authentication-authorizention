import { PageProps as InertiaPageProps } from '@inertiajs/core';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    status: number;
    image: string | null;
    created_at: string;
    updated_at: string;
}

export interface PageProps extends InertiaPageProps {
    auth: {
        user: AuthUser;
        permissions: string[];
        roles: string[];
    };
    [key: string]: any;
}
