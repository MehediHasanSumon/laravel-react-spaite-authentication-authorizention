import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

interface NavMainProps {
    items: NavItem[];
    className?: string;
}

export function NavMain({ items, className }: NavMainProps) {
    const { auth } = usePage().props;
    const permissions = auth.permissions || [];

    const hasPermission = (permission?: string | string[]): boolean => {
        if (!permission) return true;

        if (Array.isArray(permission)) {
            return permission.some((p) => permissions.includes(p));
        }
        return permissions.includes(permission);
    };

    const filterItems = (items: NavItem[]): NavItem[] => {
        return items
            .map((item) => {
                const filteredItem = { ...item };
                if (filteredItem.items && filteredItem.items.length > 0) {
                    filteredItem.items = filterItems(filteredItem.items);
                }

                return filteredItem;
            })
            .filter((item) => {
                const hasVisibleChildren = item.items && item.items.length > 0;
                return hasVisibleChildren || hasPermission(item.permission);
            });
    };

    const filteredItems = filterItems(items);

    if (filteredItems.length === 0) {
        return null;
    }

    return (
        <SidebarGroup className={className}>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarMenu>
                {filteredItems.map((item) => {
                    const Icon = item.icon;

                    if (!item.items || item.items.length === 0) {
                        if (!hasPermission(item.permission)) return null;

                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={item.isActive} tooltip={item.title}>
                                    <Link href={item.href || '#'}>
                                        {Icon && <Icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    }

                    return (
                        <Collapsible key={item.title} asChild defaultOpen={item.isActive} className="group/collapsible">
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton tooltip={item.title} className="group/trigger cursor-pointer">
                                        {Icon && <Icon className="h-4 w-4" />}
                                        <span>{item.title}</span>
                                        <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-300 ease-in-out group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down transition-all duration-300 ease-in-out">
                                    <SidebarMenuSub>
                                        {item.items.map((subItem) => {
                                            const SubIcon = subItem.icon;

                                            if (!hasPermission(subItem.permission)) return null;

                                            return (
                                                <SidebarMenuSubItem key={subItem.title}>
                                                    <SidebarMenuSubButton asChild isActive={subItem.isActive}>
                                                        <Link href={subItem.href || '#'}>
                                                            {SubIcon && <SubIcon className="h-3 w-3" />}
                                                            <span>{subItem.title}</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            );
                                        })}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
