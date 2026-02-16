import { Head } from '@inertiajs/react';
import {
    Users,
    Building2,
    FileText,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    BarChart3,
    PieChart,
    Activity,
    Target,
    Award,
    DollarSign
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Top Management Dashboard',
        href: '/top-management',
    },
];

interface TopManagementDashboardProps {
    stats: {
        totalEmployees: number;
        activeEmployees: number;
        totalDepartments: number;
        totalRequests: number;
        pendingApprovals: number;
        approvedThisMonth: number;
        rejectedThisMonth: number;
        departmentStats: Array<{
            department_name: string;
            employee_count: number;
            request_count: number;
        }>;
        monthlyTrends: {
            employees: number;
            requests: number;
            approvals: number;
        };
    };
}

export default function TopManagementDashboard({ stats }: TopManagementDashboardProps) {
    const approvalRate = stats.totalRequests > 0
        ? Math.round((stats.approvedThisMonth / stats.totalRequests) * 100)
        : 0;

    const activeEmployeeRate = stats.totalEmployees > 0
        ? Math.round((stats.activeEmployees / stats.totalEmployees) * 100)
        : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Top Management Dashboard" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Top Management Dashboard</h1>
                        <p className="text-muted-foreground mt-2">
                            Executive overview of organizational performance and key metrics
                        </p>
                    </div>
                </div>

                {/* Main Content and Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Key Metrics Row */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.totalEmployees}</div>
                                    <p className="text-xs text-muted-foreground">
                                        +{stats.monthlyTrends.employees} from last month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                                    <Activity className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.activeEmployees}</div>
                                    <p className="text-xs text-muted-foreground">
                                        {activeEmployeeRate}% of total workforce
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
                                    <p className="text-xs text-muted-foreground">
                                        Requires attention
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
                                    <Target className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{approvalRate}%</div>
                                    <p className="text-xs text-muted-foreground">
                                        This month
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Department Performance */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Department Performance</CardTitle>
                                <CardDescription>
                                    Employee distribution and request activity by department
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {stats.departmentStats.map((dept, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center space-x-4">
                                                <Building2 className="h-8 w-8 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">{dept.department_name}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {dept.employee_count} employees
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium">{dept.request_count}</p>
                                                <p className="text-sm text-muted-foreground">requests</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Monthly Trends */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Request Trends</CardTitle>
                                    <CardDescription>Monthly request activity</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <FileText className="h-4 w-4 text-blue-500" />
                                            <span className="text-sm">Total Requests</span>
                                        </div>
                                        <Badge variant="secondary">{stats.monthlyTrends.requests}</Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <span className="text-sm">Approved</span>
                                        </div>
                                        <Badge variant="default" className="bg-green-100 text-green-800">
                                            {stats.monthlyTrends.approvals}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Clock className="h-4 w-4 text-yellow-500" />
                                            <span className="text-sm">Pending</span>
                                        </div>
                                        <Badge variant="secondary">{stats.pendingApprovals}</Badge>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Performance Metrics</CardTitle>
                                    <CardDescription>Key performance indicators</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span>Employee Engagement</span>
                                            <span>{activeEmployeeRate}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-blue-600 h-2 rounded-full" 
                                                style={{ width: `${activeEmployeeRate}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span>Approval Efficiency</span>
                                            <span>{approvalRate}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-green-600 h-2 rounded-full" 
                                                style={{ width: `${approvalRate}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span>Department Coverage</span>
                                            <span>{Math.round((stats.departmentStats.length / stats.totalDepartments) * 100)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-yellow-600 h-2 rounded-full" 
                                                style={{ width: `${(stats.departmentStats.length / stats.totalDepartments) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="h-5 w-5" />
                                    Executive Actions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="text-center p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                                    <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">Advanced Analytics</p>
                                    <p className="text-xs text-muted-foreground mt-1">Coming Soon</p>
                                </div>
                                <div className="text-center p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                                    <PieChart className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">Executive Reports</p>
                                    <p className="text-xs text-muted-foreground mt-1">Coming Soon</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Priority Alerts */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5" />
                                    Priority Alerts
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {stats.pendingApprovals > 10 && (
                                        <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                            <div>
                                                <p className="text-sm font-medium text-yellow-800">High Approval Backlog</p>
                                                <p className="text-xs text-yellow-700">{stats.pendingApprovals} pending approvals</p>
                                            </div>
                                        </div>
                                    )}

                                    {activeEmployeeRate < 80 && (
                                        <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                                            <XCircle className="h-4 w-4 text-red-600" />
                                            <div>
                                                <p className="text-sm font-medium text-red-800">Low Employee Engagement</p>
                                                <p className="text-xs text-red-700">Only {activeEmployeeRate}% active employees</p>
                                            </div>
                                        </div>
                                    )}

                                    {stats.departmentStats.length === 0 && (
                                        <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                            <Building2 className="h-4 w-4 text-blue-600" />
                                            <div>
                                                <p className="text-sm font-medium text-blue-800">Department Data Unavailable</p>
                                                <p className="text-xs text-blue-700">Unable to load department statistics</p>
                                            </div>
                                        </div>
                                    )}

                                    {stats.pendingApprovals === 0 && activeEmployeeRate >= 80 && stats.departmentStats.length > 0 && (
                                        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                            <div>
                                                <p className="text-sm font-medium text-green-800">All Systems Normal</p>
                                                <p className="text-xs text-green-700">No priority alerts at this time</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Department Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building2 className="h-5 w-5" />
                                    Department Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Total Departments</span>
                                        <Badge variant="outline">{stats.totalDepartments}</Badge>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Active Departments</span>
                                        <Badge variant="outline">{stats.departmentStats.length}</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Avg Employees/Dept</span>
                                        <Badge variant="outline">
                                            {stats.totalEmployees > 0 && stats.departmentStats.length > 0
                                                ? Math.round(stats.totalEmployees / stats.departmentStats.length)
                                                : 0}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Financial Overview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <DollarSign className="h-5 w-5" />
                                    Financial Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center p-6 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                                    <DollarSign className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">Financial metrics</p>
                                    <p className="text-xs text-muted-foreground mt-1">Integration pending</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}