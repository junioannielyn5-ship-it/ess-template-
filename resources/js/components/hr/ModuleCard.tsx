import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ModuleCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    href: string;
    color: string;
}

export function ModuleCard({ title, description, icon: Icon, href, color }: ModuleCardProps) {
    return (
        <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
            <Link href={href}>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${color}`}>
                            <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">
                                {title}
                            </CardTitle>
                            <CardDescription>{description}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Link>
        </Card>
    );
}

interface ModuleGridProps {
    modules: ModuleCardProps[];
}

export function ModuleGrid({ modules }: ModuleGridProps) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
                <ModuleCard key={module.href} {...module} />
            ))}
        </div>
    );
}
