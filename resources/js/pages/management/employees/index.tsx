import { Head, Link } from '@inertiajs/react';
import { Plus, Search, Users, Edit, Eye, Trash2, Building2, UserCheck, UserX, Filter } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/hooks/use-auth';

interface Employee {
    employee_id: number;
    employee_code: string;
    first_name: string;
    last_name: string;
    job_title: string;
    department: {
        department_name: string;
    } | null;
    position: {
        position_name: string;
    } | null;
    status: 'active' | 'inactive';
    date_of_joining: string;
}

interface EmployeesIndexProps {
    employees: {
        data: Employee[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: any[];
    };
    departments: { department_id: number; department_name: string }[];
    filters: {
        search?: string;
        department_id?: string;
        status?: string;
    };
}

export default function EmployeesIndex({ employees, departments, filters }: EmployeesIndexProps) {
    const { isHrAdmin, isSystemAdmin } = useAuth();
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        // Implement search functionality
    };

    const getStatusBadge = (status: string) => {
        return status === 'active' ? (
            <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
        ) : (
            <Badge variant="secondary" className="bg-gray-100 text-gray-800">Inactive</Badge>
        );
    };

    return (
        <AppLayout>
            <Head title="Employee Directory" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Employee Directory</h1>
                        <p className="text-muted-foreground mt-2">
                            {isHrAdmin || isSystemAdmin ? 'Manage and view all employee records' : 'View your team members'}
                        </p>
                    </div>
                    {(isHrAdmin || isSystemAdmin) && (
                        <Button asChild>
                            <Link href="/management/employees/create">
                                <Plus className="h-4 w-4 mr-2" />
                                Add Employee
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Main Content and Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Search and Filters */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Search & Filter</CardTitle>
                                <CardDescription>
                                    Find employees by name, department, or status
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSearch} className="flex gap-4">
                                    <div className="flex-1">
                                        <Input
                                            placeholder="Search employees..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full"
                                        />
                                    </div>
                                    <Button type="submit" variant="outline">
                                        <Search className="h-4 w-4 mr-2" />
                                        Search
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Employees Grid */}
                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {(employees?.data ?? []).map((employee) => (
                                <Card key={employee.employee_id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-lg">
                                                    {employee.first_name} {employee.last_name}
                                                </CardTitle>
                                                <CardDescription>
                                                    {employee.employee_code}
                                                </CardDescription>
                                            </div>
                                            {getStatusBadge(employee.status)}
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div>
                                                <span className="text-sm font-medium text-muted-foreground">Job Title:</span>
                                                <p className="text-sm">{employee.job_title}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-muted-foreground">Department:</span>
                                                <p className="text-sm">{employee.department?.department_name ?? 'Unassigned'}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-muted-foreground">Position:</span>
                                                <p className="text-sm">{employee.position?.position_name ?? 'Unassigned'}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-muted-foreground">Joined:</span>
                                                <p className="text-sm">
                                                    {new Date(employee.date_of_joining).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 mt-4">
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/management/employees/${employee.employee_id}`}>
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    View
                                                </Link>
                                            </Button>
                                            {(isHrAdmin || isSystemAdmin) && (
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/management/employees/${employee.employee_id}/edit`}>
                                                        <Edit className="h-4 w-4 mr-1" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {(employees?.data ?? []).length === 0 && (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <Users className="h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">No employees found</h3>
                                    <p className="text-muted-foreground text-center mb-4">
                                        {search ? 'No employees match your search criteria.' : 'Get started by adding your first employee.'}
                                    </p>
                                    {(isHrAdmin || isSystemAdmin) && (
                                        <Button asChild>
                                            <Link href="/management/employees/create">
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Employee
                                            </Link>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Pagination */}
                        {employees.last_page > 1 && (
                            <div className="flex justify-center mt-8">
                                <div className="flex gap-2">
                                    {(employees?.links ?? []).filter(link => link.url).map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={link.active ? "default" : "outline"}
                                            size="sm"
                                            asChild
                                        >
                                            <Link href={link.url!} dangerouslySetInnerHTML={{ __html: link.label }} />
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Employee Statistics */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Statistics
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Total Employees</span>
                                    <Badge variant="secondary">{employees.total}</Badge>
                                </div>
                                <Separator />
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <UserCheck className="h-4 w-4 text-green-600" />
                                            <span className="text-sm">Active</span>
                                        </div>
                                        <Badge variant="default" className="bg-green-100 text-green-800">
                                            {(employees?.data ?? []).filter(emp => emp.status === 'active').length}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <UserX className="h-4 w-4 text-gray-600" />
                                            <span className="text-sm">Inactive</span>
                                        </div>
                                        <Badge variant="secondary">
                                            {(employees?.data ?? []).filter(emp => emp.status === 'inactive').length}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Department Breakdown */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building2 className="h-5 w-5" />
                                    Departments
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {departments.map((dept) => {
                                        const deptEmployees = (employees?.data ?? []).filter(
                                            emp => emp.department?.department_name === dept.department_name
                                        ).length;
                                        return (
                                            <div key={dept.department_id} className="flex items-center justify-between">
                                                <span className="text-sm">{dept.department_name}</span>
                                                <Badge variant="outline">{deptEmployees}</Badge>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Filters */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Filter className="h-5 w-5" />
                                    Quick Filters
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="outline" size="sm" className="w-full justify-start">
                                    <UserCheck className="h-4 w-4 mr-2" />
                                    Active Only
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start">
                                    <UserX className="h-4 w-4 mr-2" />
                                    Inactive Only
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start">
                                    <Building2 className="h-4 w-4 mr-2" />
                                    Unassigned
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}