import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    BarChart2,
    BookOpen,
    Briefcase,
    ClipboardList,
    CreditCard,
    Database,
    FileText,
    Fuel,
    LayoutGrid,
    Settings,
    Shield,
    Upload,
    UserCheck,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },




    {
        title: 'User Management',
        icon: Users,
        permission: ['view-role', 'view-permission', 'view-user'],
        items: [
            {
                title: 'User Roles',
                href: route('admin.roles.index'),
                icon: Shield,
                permission: 'view-role',
            },
            {
                title: 'User Permissions',
                href: route('admin.permissions.index'),
                icon: UserCheck,
                permission: 'view-permission',
            },
            {
                title: 'All Users',
                href: route('admin.users.index'),
                icon: Users,
                permission: 'view-user',
            },
        ],
    },

];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
