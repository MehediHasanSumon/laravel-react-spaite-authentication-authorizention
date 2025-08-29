import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { toastError, toastSuccess } from '@/lib/libs';
import { type BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, type ReactNode } from 'react';
import { ToastContainer } from 'react-toastify';

interface FlashMessage {
    success?: string;
    error?: string;
}

interface PageProps {
    flash?: FlashMessage;
}

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs, ...props }: AppLayoutProps) {
    const { props: pageProps } = usePage<PageProps | any>();

    useEffect(() => {
        const { flash } = pageProps;

        if (flash?.success) {
            toastSuccess(flash.success);
        }

        if (flash?.error) {
            toastError(flash.error);
        }
    }, [pageProps.flash]);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            <ToastContainer />
            {children}
        </AppLayoutTemplate>
    );
}
