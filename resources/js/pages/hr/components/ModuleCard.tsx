import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ModuleCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    href: string;
    color: string;
    badge?: number;
}

export function ModuleCard({ title, description, icon: Icon, href, color, badge }: ModuleCardProps) {
    return (
        <Card className="hover:shadow-lg transition-shadow cursor-pointer group relative">
            <Link href={href}>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${color}`}>
                            <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1">
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">
                                {title}
                            </CardTitle>
                            <CardDescription>{description}</CardDescription>
                        </div>
                        {badge !== undefined && badge > 0 && (
                            <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                {badge > 99 ? '99+' : badge}
                            </span>
                        )}
                    </div>
                </CardHeader>
            </Link>
        </Card>
    );
}
