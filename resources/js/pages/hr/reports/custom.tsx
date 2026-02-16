import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft, Filter, Search, Download, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface CustomReportsProps {
    departments: Array<{ department_id: number; department_name: string }>;
    positions: Array<{ position_id: number; position_name: string }>;
    reportData: {
        employees: Array<{
            employee_id: number;
            employee_code: string;
            first_name: string;
            last_name: string;
            department?: { department_name: string };
            position?: { position_name: string };
            status: string;
            date_of_joining: string;
        }>;
        metrics: {
            total_employees: number;
            active_employees: number;
            inactive_employees: number;
            average_tenure_years: number;
        };
        filters_applied: Record<string, any>;
    };
    filters: Record<string, any>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Reports', href: '/hr/reports' },
    { title: 'Custom Reports', href: '/hr/reports/custom' },
];

export default function CustomReports({ departments, positions, reportData, filters }: CustomReportsProps) {
    const { data, setData, get, processing } = useForm({
        department_id: filters.department_id || 'all',
        position_id: filters.position_id || 'all',
        status: filters.status || 'all',
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        get('/hr/reports/custom', {
            data,
            preserveState: true,
        });
    };

    const clearFilters = () => {
        setData({
            department_id: 'all',
            position_id: 'all',
            status: 'all',
            date_from: '',
            date_to: '',
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Custom Reports - HR Reports" />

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
                            <h1 className="text-3xl font-bold">Custom Reports</h1>
                            <p className="text-muted-foreground">
                                Build and export custom reports with selected metrics
                            </p>
                        </div>
                    </div>
                    {reportData.employees && reportData.employees.length > 0 && (
                        <Button variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            Export Results
                        </Button>
                    )}
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Report Filters
                        </CardTitle>
                        <CardDescription>
                            Customize your report by applying filters
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="department_id">Department</Label>
                                    <Select value={data.department_id} onValueChange={(value) => setData('department_id', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Departments" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Departments</SelectItem>
                                            {departments.map((dept) => (
                                                <SelectItem key={dept.department_id} value={dept.department_id.toString()}>
                                                    {dept.department_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="position_id">Position</Label>
                                    <Select value={data.position_id} onValueChange={(value) => setData('position_id', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Positions" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Positions</SelectItem>
                                            {positions.map((pos) => (
                                                <SelectItem key={pos.position_id} value={pos.position_id.toString()}>
                                                    {pos.position_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Statuses</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                            <SelectItem value="terminated">Terminated</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="date_from">Date From</Label>
                                    <Input
                                        id="date_from"
                                        type="date"
                                        value={data.date_from}
                                        onChange={(e) => setData('date_from', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="date_to">Date To</Label>
                                    <Input
                                        id="date_to"
                                        type="date"
                                        value={data.date_to}
                                        onChange={(e) => setData('date_to', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    <Search className="h-4 w-4 mr-2" />
                                    Generate Report
                                </Button>
                                <Button type="button" variant="outline" onClick={clearFilters}>
                                    Clear Filters
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Report Results */}
                {reportData.employees && (
                    <>
                        {/* Summary Metrics */}
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Results</CardTitle>
                                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{reportData.metrics.total_employees}</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active</CardTitle>
                                    <Badge variant="default" className="bg-green-100 text-green-800">
                                        {reportData.metrics.active_employees}
                                    </Badge>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-lg font-semibold">
                                        {reportData.metrics.total_employees > 0
                                            ? Math.round((reportData.metrics.active_employees / reportData.metrics.total_employees) * 100)
                                            : 0}% of total
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Inactive</CardTitle>
                                    <Badge variant="secondary">
                                        {reportData.metrics.inactive_employees}
                                    </Badge>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-lg font-semibold">
                                        {reportData.metrics.total_employees > 0
                                            ? Math.round((reportData.metrics.inactive_employees / reportData.metrics.total_employees) * 100)
                                            : 0}% of total
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Avg Tenure</CardTitle>
                                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{reportData.metrics.average_tenure_years} years</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Employee List */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Employee Details</CardTitle>
                                <CardDescription>
                                    Detailed list of employees matching your criteria
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {reportData.employees.map((employee) => (
                                        <div key={employee.employee_id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="space-y-1">
                                                <p className="font-medium">
                                                    {employee.first_name} {employee.last_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {employee.employee_code} • {employee.department?.department_name || 'No Department'} • {employee.position?.position_name || 'No Position'}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Joined: {new Date(employee.date_of_joining).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                                                {employee.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </AppLayout>
    );
}