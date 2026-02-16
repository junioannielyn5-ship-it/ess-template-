import { Head, Link } from '@inertiajs/react';
import { 
    ArrowLeft,
    BarChart3,
    FileText,
    Clock,
    Users,
    TrendingUp,
    Download,
    Calendar,
    PieChart,
    Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface ReportSummary {
    total_requests_this_month: number;
    approval_rate: number;
    avg_processing_time: number;
    active_employees: number;
    new_hires_this_month: number;
    terminations_this_month: number;
}

interface ReportsPageProps {
    summary: ReportSummary;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Reports', href: '/hr/reports' },
];

const reportModules = [
    {
        title: 'Request Reports',
        description: 'Detailed reports on all employee requests with filtering and export options',
        icon: FileText,
        href: '/reporting/requests',
        color: 'bg-blue-500',
    },
    {
        title: 'SLA Performance',
        description: 'Track approval turnaround times and SLA compliance metrics',
        icon: Clock,
        href: '/reporting/sla',
        color: 'bg-green-500',
    },
    {
        title: 'Employee Analytics',
        description: 'Workforce demographics, turnover rates, and headcount trends',
        icon: Users,
        href: '/hr/reports/employees',
        color: 'bg-purple-500',
    },
    {
        title: 'Department Statistics',
        description: 'Performance metrics and statistics by department',
        icon: BarChart3,
        href: '/hr/reports/departments',
        color: 'bg-orange-500',
    },
    {
        title: 'Attendance Reports',
        description: 'Leave patterns, attendance trends, and absence analysis',
        icon: Calendar,
        href: '/hr/reports/attendance',
        color: 'bg-cyan-500',
    },
    {
        title: 'Custom Reports',
        description: 'Build and export custom reports with selected metrics',
        icon: PieChart,
        href: '/hr/reports/custom',
        color: 'bg-pink-500',
    },
];

export default function ReportsPage({ summary }: ReportsPageProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports - HR" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/hr">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold">HR Reports</h1>
                            <p className="text-muted-foreground">
                                Generate insights and analytics for HR operations
                            </p>
                        </div>
                    </div>
                    <Button variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Export Summary
                    </Button>
                </div>

                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Requests This Month</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.total_requests_this_month}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{summary.approval_rate}%</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Processing</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.avg_processing_time}h</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.active_employees}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">New Hires</CardTitle>
                            <Activity className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">+{summary.new_hires_this_month}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Terminations</CardTitle>
                            <Activity className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{summary.terminations_this_month}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Report Modules */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">Available Reports</h2>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {reportModules.map((module) => (
                            <Card key={module.href} className="hover:shadow-lg transition-shadow cursor-pointer group">
                                <Link href={module.href}>
                                    <CardHeader>
                                        <div className="flex items-center gap-3">
                                            <div className={`p-3 rounded-lg ${module.color}`}>
                                                <module.icon className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg group-hover:text-primary transition-colors">
                                                    {module.title}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {module.description}
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                </Link>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Quick Stats Chart Placeholder */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Monthly Trends
                        </CardTitle>
                        <CardDescription>
                            Request volume and approval rates over the last 6 months
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 flex items-center justify-center border-2 border-dashed rounded-lg">
                            <div className="text-center text-muted-foreground">
                                <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                <p>Chart visualization coming soon</p>
                                <p className="text-sm">Connect to a charting library like Recharts</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
