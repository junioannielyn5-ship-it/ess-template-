import { Link } from '@inertiajs/react';
import { BookOpen, Folder, Moon } from 'lucide-react';
import { useMemo } from 'react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { filterNavSections, mainNavSections } from '@/lib/navigation';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { role, permissions, isAuthenticated } = useAuth();

    // Filter navigation based on user role and permissions
    const filteredSections = useMemo(() => {
        if (!isAuthenticated) {
            return [];
        }
        return filterNavSections(mainNavSections, role, permissions);
    }, [role, permissions, isAuthenticated]);

    return (
        <Sidebar collapsible="icon" variant="inset" className="sidebar-light-moon">
            <SidebarHeader className="relative">
                <div className="flex items-center justify-between px-4 py-2">
                    <div className="flex items-center gap-2">
                        <Moon className="h-6 w-6 text-gray-700 drop-shadow-sm" />
                        <span className="text-sm font-semibold text-gray-800 drop-shadow-sm">HR Portal</span>
                    </div>
                </div>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard.url()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="relative z-10">
                {filteredSections.map((section, index) => (
                    <SidebarGroup key={section.title || index} className="px-2">
                        {section.title && (
                            <SidebarGroupLabel className="text-gray-700 font-medium">
                                {section.title}
                            </SidebarGroupLabel>
                        )}
                        <NavMain
                            items={section.items.map((item) => ({
                                title: item.title,
                                href: item.href,
                                icon: item.icon,
                            }))}
                        />
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="relative z-10 border-t border-gray-200">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
