import { Head, Link } from '@inertiajs/react';
import { 
    Users, 
    Building2, 
    Briefcase, 
    ClipboardCheck, 
    Megaphone, 
    FileText, 
    Clock, 
    Shield,
    UserPlus
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface HRStats {
    total_employees: number;
    pending_requests: number;
    active_announcements: number;
    departments_count: number;
    positions_count: number;
}

interface HRDashboardProps {
    stats: HRStats;
}

const hrModules = [
    {
        title: 'Employee Directory',
        description: 'View, search, and manage all employee records',
        icon: Users,
        href: '/management/employees',
        color: 'bg-blue-500',
    },
    {
        title: 'Add Employee',
        description: 'Create new employee accounts',
        icon: UserPlus,
        href: '/management/employees/create',
        color: 'bg-green-500',
    },
    {
        title: 'Departments',
        description: 'Manage company departments',
        icon: Building2,
        href: '/management/departments',
        color: 'bg-purple-500',
    },
    {
        title: 'Positions',
        description: 'Manage job positions',
        icon: Briefcase,
        href: '/management/positions',
        color: 'bg-orange-500',
    },
    {
        title: 'Approval Queue',
        description: 'Review and process pending requests',
        icon: ClipboardCheck,
        href: '/approval-queue',
        color: 'bg-amber-500',
    },
    {
        title: 'Announcements',
        description: 'Create and publish company announcements',
        icon: Megaphone,
        href: '/announcements',
        color: 'bg-pink-500',
    },
    {
        title: 'Request Reports',
        description: 'Generate and export request reports',
        icon: FileText,
        href: '/reporting/requests',
        color: 'bg-cyan-500',
    },
    {
        title: 'SLA Reports',
        description: 'Track approval turnaround times',
        icon: Clock,
        href: '/reporting/sla',
        color: 'bg-indigo-500',
    },
    {
        title: 'Audit Logs',
        description: 'View system activity and audit trail',
        icon: Shield,
        href: '/management/audit-logs',
        color: 'bg-red-500',
    },
];

export default function HRDashboard({ stats }: HRDashboardProps) {
    return (
        <AppLayout>
            <Head title="HR Dashboard" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold">HR Dashboard</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage employees, approvals, announcements, and reports
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_employees}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-600">{stats.pending_requests}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Announcements</CardTitle>
                            <Megaphone className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.active_announcements}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Departments</CardTitle>
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.departments_count}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Positions</CardTitle>
                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.positions_count}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions Grid */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">HR Modules</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {hrModules.map((module) => (
                            <Card key={module.href} className="hover:shadow-lg transition-shadow cursor-pointer group">
                                <Link href={module.href}>
                                    <CardHeader>
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${module.color}`}>
                                                <module.icon className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg group-hover:text-primary transition-colors">
                                                    {module.title}
                                                </CardTitle>
                                                <CardDescription>{module.description}</CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                </Link>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
