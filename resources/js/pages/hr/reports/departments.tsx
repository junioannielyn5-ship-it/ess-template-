import { Head } from '@inertiajs/react';
import { ArrowLeft, BarChart3, Users, FileText, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface DepartmentStats {
    department_name: string;
    employee_count: number;
    avg_leave_balance: number;
    recent_requests: number;
    requests_per_employee: number;
}

interface DepartmentReportsProps {
    statistics: {
        departments: DepartmentStats[];
        total_departments: number;
        total_employees: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Reports', href: '/hr/reports' },
    { title: 'Department Statistics', href: '/hr/reports/departments' },
];

export default function DepartmentReports({ statistics }: DepartmentReportsProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Department Statistics - HR Reports" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" asChild>
                            <a href="/hr/reports">
                                <ArrowLeft className="h-4 w-4" />
                            </a>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold">Department Statistics</h1>
                            <p className="text-muted-foreground">
                                Performance metrics and statistics by department
                            </p>
                        </div>
                    </div>
                    <Button variant="outline">
                        <FileText className="h-4 w-4 mr-2" />
                        Export Report
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Departments</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{statistics.total_departments}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{statistics.total_employees}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg Employees/Dept</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {statistics.total_departments > 0
                                    ? Math.round(statistics.total_employees / statistics.total_departments)
                                    : 0}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Department Details */}
                <div className="grid gap-6">
                    {statistics.departments.map((dept, index) => (
                        <Card key={index}>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>{dept.department_name}</span>
                                    <Badge variant="secondary">
                                        {dept.employee_count} employees
                                    </Badge>
                                </CardTitle>
                                <CardDescription>
                                    Department performance metrics and statistics
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-muted-foreground">Employee Count</p>
                                        <p className="text-2xl font-bold">{dept.employee_count}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-muted-foreground">Avg Leave Balance</p>
                                        <p className="text-2xl font-bold">{dept.avg_leave_balance} days</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-muted-foreground">Recent Requests (30 days)</p>
                                        <p className="text-2xl font-bold">{dept.recent_requests}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {dept.requests_per_employee} per employee
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}