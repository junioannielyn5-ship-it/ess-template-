import { Head } from '@inertiajs/react';
import { ArrowLeft, Users, TrendingUp, UserCheck, UserX, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface EmployeeAnalyticsProps {
    analytics: {
        total_employees: number;
        active_employees: number;
        inactive_employees: number;
        terminated_employees: number;
        department_breakdown: Array<{
            department_name: string;
            count: number;
        }>;
        position_breakdown: Array<{
            position_name: string;
            count: number;
        }>;
        turnover_rate: number;
        average_tenure_years: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Reports', href: '/hr/reports' },
    { title: 'Employee Analytics', href: '/hr/reports/employees' },
];

export default function EmployeeReports({ analytics }: EmployeeAnalyticsProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Employee Analytics - HR Reports" />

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
                            <h1 className="text-3xl font-bold">Employee Analytics</h1>
                            <p className="text-muted-foreground">
                                Workforce demographics, turnover rates, and headcount trends
                            </p>
                        </div>
                    </div>
                    <Button variant="outline">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Export Analytics
                    </Button>
                </div>

                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.total_employees}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                            <UserCheck className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.active_employees}</div>
                            <p className="text-xs text-muted-foreground">
                                {analytics.total_employees > 0
                                    ? Math.round((analytics.active_employees / analytics.total_employees) * 100)
                                    : 0}% of total
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Turnover Rate</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.turnover_rate}%</div>
                            <p className="text-xs text-muted-foreground">Last 12 months</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg Tenure</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.average_tenure_years} years</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Employee Status Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employee Status Distribution</CardTitle>
                        <CardDescription>Breakdown of employees by current status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Active</span>
                                    <Badge variant="default">{analytics.active_employees}</Badge>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-green-500 h-2 rounded-full"
                                        style={{
                                            width: `${analytics.total_employees > 0
                                                ? (analytics.active_employees / analytics.total_employees) * 100
                                                : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Inactive</span>
                                    <Badge variant="secondary">{analytics.inactive_employees}</Badge>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-yellow-500 h-2 rounded-full"
                                        style={{
                                            width: `${analytics.total_employees > 0
                                                ? (analytics.inactive_employees / analytics.total_employees) * 100
                                                : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Terminated</span>
                                    <Badge variant="destructive">{analytics.terminated_employees}</Badge>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-red-500 h-2 rounded-full"
                                        style={{
                                            width: `${analytics.total_employees > 0
                                                ? (analytics.terminated_employees / analytics.total_employees) * 100
                                                : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Department Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle>Department Distribution</CardTitle>
                        <CardDescription>Employee distribution across departments</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {analytics.department_breakdown.map((dept, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{dept.department_name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-blue-500 h-2 rounded-full"
                                                style={{
                                                    width: `${analytics.active_employees > 0
                                                        ? (dept.count / analytics.active_employees) * 100
                                                        : 0}%`
                                                }}
                                            ></div>
                                        </div>
                                        <Badge variant="outline">{dept.count}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Position Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle>Position Distribution</CardTitle>
                        <CardDescription>Employee distribution across positions</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {analytics.position_breakdown.map((position, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{position.position_name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-purple-500 h-2 rounded-full"
                                                style={{
                                                    width: `${analytics.active_employees > 0
                                                        ? (position.count / analytics.active_employees) * 100
                                                        : 0}%`
                                                }}
                                            ></div>
                                        </div>
                                        <Badge variant="outline">{position.count}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}