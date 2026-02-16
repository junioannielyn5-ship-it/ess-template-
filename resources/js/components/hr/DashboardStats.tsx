import { Users, ClipboardCheck, Megaphone, Building2, Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DashboardStatsProps {
    stats: {
        total_employees: number;
        pending_requests: number;
        active_announcements: number;
        departments_count: number;
        positions_count: number;
    };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
    const statCards = [
        {
            title: 'Total Employees',
            value: stats.total_employees,
            icon: Users,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Pending Requests',
            value: stats.pending_requests,
            icon: ClipboardCheck,
            color: 'text-amber-600',
            bgColor: 'bg-amber-100',
        },
        {
            title: 'Active Announcements',
            value: stats.active_announcements,
            icon: Megaphone,
            color: 'text-pink-600',
            bgColor: 'bg-pink-100',
        },
        {
            title: 'Departments',
            value: stats.departments_count,
            icon: Building2,
            color: 'text-purple-600',
            bgColor: 'bg-purple-100',
        },
        {
            title: 'Positions',
            value: stats.positions_count,
            icon: Briefcase,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100',
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {statCards.map((stat) => (
                <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <div className={`p-2 rounded-full ${stat.bgColor}`}>
                            <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
