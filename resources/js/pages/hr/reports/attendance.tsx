import { Head } from '@inertiajs/react';
import { ArrowLeft, Calendar, TrendingUp, BarChart3, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface AttendanceReportsProps {
    attendance: {
        leave_by_month: Record<number, { month: number; count: number }>;
        leave_by_type: Array<{ type_name: string; count: number }>;
        leave_balance_distribution: Array<{ balance_range: string; count: number }>;
        top_leave_users: Array<{ first_name: string; last_name: string; leave_count: number }>;
        current_year: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Reports', href: '/hr/reports' },
    { title: 'Attendance Reports', href: '/hr/reports/attendance' },
];

const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export default function AttendanceReports({ attendance }: AttendanceReportsProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Attendance Reports - HR Reports" />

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
                            <h1 className="text-3xl font-bold">Attendance Reports</h1>
                            <p className="text-muted-foreground">
                                Leave patterns, attendance trends, and absence analysis for {attendance.current_year}
                            </p>
                        </div>
                    </div>
                    <Button variant="outline">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Export Report
                    </Button>
                </div>

                {/* Monthly Leave Trends */}
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Leave Trends</CardTitle>
                        <CardDescription>Number of leave requests submitted each month</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-6">
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
                                const data = attendance.leave_by_month[month];
                                const count = data ? data.count : 0;
                                return (
                                    <div key={month} className="text-center space-y-2">
                                        <p className="text-sm font-medium text-muted-foreground">
                                            {monthNames[month - 1].slice(0, 3)}
                                        </p>
                                        <div className="text-2xl font-bold">{count}</div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-blue-500 h-2 rounded-full"
                                                style={{
                                                    width: `${Math.min((count / 50) * 100, 100)}%`
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Leave Types Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Types Distribution</CardTitle>
                        <CardDescription>Breakdown of leave requests by type</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {attendance.leave_by_type.map((type, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{type.type_name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-32 bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-green-500 h-2 rounded-full"
                                                style={{
                                                    width: `${attendance.leave_by_type.length > 0
                                                        ? (type.count / Math.max(...attendance.leave_by_type.map(t => t.count))) * 100
                                                        : 0}%`
                                                }}
                                            ></div>
                                        </div>
                                        <Badge variant="outline">{type.count}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Leave Balance Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Balance Distribution</CardTitle>
                        <CardDescription>Distribution of remaining leave days across employees</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            {attendance.leave_balance_distribution.map((range, index) => (
                                <div key={index} className="text-center space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">{range.balance_range}</p>
                                    <div className="text-2xl font-bold">{range.count}</div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-orange-500 h-2 rounded-full"
                                            style={{
                                                width: `${attendance.leave_balance_distribution.length > 0
                                                    ? (range.count / Math.max(...attendance.leave_balance_distribution.map(r => r.count))) * 100
                                                    : 0}%`
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Leave Users */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Leave Users</CardTitle>
                        <CardDescription>Employees with the highest number of leave requests (last 12 months)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {attendance.top_leave_users.map((user, index) => (
                                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                            <Users className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{user.first_name} {user.last_name}</p>
                                            <p className="text-sm text-muted-foreground">Employee</p>
                                        </div>
                                    </div>
                                    <Badge variant="secondary">
                                        {user.leave_count} requests
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}