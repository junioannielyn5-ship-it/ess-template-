import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { Search, Users, Building2, Briefcase, Shield, Mail, Phone, Calendar, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { index as managementIndex, departments as departmentsRoute, positions as positionsRoute } from '@/routes/management';

interface Employee {
    employee_id: number;
    employee_code?: string;
    first_name: string;
    last_name: string;
    full_name?: string;
    email: string;
    phone?: string;
    hire_date: string;
    date_of_joining?: string;
    job_title?: string;
    position?: string;
    position_id?: number;
    status: string;
    department?: string;
    department_id?: number;
    role?: string;
    role_id?: number;
}

interface Department {
    department_id: number;
    department_name: string;
}

interface Position {
    position_id: number;
    position_name: string;
}

interface Role {
    role_id: number;
    role_name: string;
}

interface Filters {
    search?: string;
    department_id?: string;
    position_id?: string;
    role_id?: string;
    status?: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface ManagementIndexProps {
    employees: {
        data: Employee[];
        current_page?: number;
        last_page?: number;
        links?: PaginationLink[];
    };
    departments: Department[];
    positions: Position[];
    roles: Role[];
    filters: Filters;
}

export default function Index({ employees, departments, positions, roles, filters }: ManagementIndexProps) {
    const { auth } = usePage<{ auth: { user: { is_system_admin: boolean; is_hr_admin: boolean } } }>().props;
    const canManageMasterData = auth.user.is_system_admin || auth.user.is_hr_admin;

    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedDepartment, setSelectedDepartment] = useState(filters.department_id || 'all');
    const [selectedPosition, setSelectedPosition] = useState(filters.position_id || 'all');
    const [selectedRole, setSelectedRole] = useState(filters.role_id || 'all');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedDepartment && selectedDepartment !== 'all') params.append('department_id', selectedDepartment);
        if (selectedPosition && selectedPosition !== 'all') params.append('position_id', selectedPosition);
        if (selectedRole && selectedRole !== 'all') params.append('role_id', selectedRole);
        if (selectedStatus && selectedStatus !== 'all') params.append('status', selectedStatus);

        window.location.href = managementIndex.url() + (params.toString() ? '?' + params.toString() : '');
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge variant="default" className="bg-green-500">Active</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Inactive</Badge>;
            case 'terminated':
                return <Badge variant="destructive">Terminated</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <>
            <Head title="Employee Directory" />

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Employee Directory</h1>
                        <p className="text-muted-foreground">Manage and view employee information</p>
                    </div>
                    {canManageMasterData && (
                        <div className="flex gap-2">
                            <Link href="/management/employees/create">
                                <Button>
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Add Employee
                                </Button>
                            </Link>
                            <Link href={departmentsRoute.url()}>
                                <Button variant="outline">
                                    <Building2 className="w-4 h-4 mr-2" />
                                    Departments
                                </Button>
                            </Link>
                            <Link href={positionsRoute.url()}>
                                <Button variant="outline">
                                    <Briefcase className="w-4 h-4 mr-2" />
                                    Positions
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Search and Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search by name, email, or ID..."
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                />
                            </div>
                            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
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
                            <Select value={selectedPosition} onValueChange={setSelectedPosition}>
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
                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Roles" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Roles</SelectItem>
                                    {roles.map((role) => (
                                        <SelectItem key={role.role_id} value={role.role_id.toString()}>
                                            {role.role_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                    <SelectItem value="terminated">Terminated</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch} className="w-full">
                                <Search className="w-4 h-4 mr-2" />
                                Search
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Employee List */}
                <div className="grid gap-4">
                    {employees.data.map((employee) => (
                        <Card key={employee.employee_id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Users className="w-5 h-5 text-muted-foreground" />
                                            <h3 className="text-lg font-semibold">{employee.full_name}</h3>
                                            {getStatusBadge(employee.status)}
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="text-muted-foreground">Employee ID:</span>
                                                <span className="font-medium">{employee.employee_code}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Mail className="w-4 h-4 text-muted-foreground" />
                                                <span className="truncate">{employee.email}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Building2 className="w-4 h-4 text-muted-foreground" />
                                                <span>{employee.department || 'No Department'}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="w-4 h-4 text-muted-foreground" />
                                                <span>{employee.position || employee.job_title || 'Not Set'}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4 text-muted-foreground" />
                                                <span>{employee.role || 'No Role'}</span>
                                            </div>
                                            {employee.phone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                                    <span>{employee.phone}</span>
                                                </div>
                                            )}
                                            {employee.date_of_joining && (
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 text-muted-foreground" />
                                                    <span>Joined {format(new Date(employee.date_of_joining), 'MMM dd, yyyy')}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Pagination */}
                {employees.last_page && employees.last_page > 1 && (
                    <div className="flex justify-center mt-8">
                        <div className="flex gap-2">
                            {(employees.links ?? []).filter(link => link.url).map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url!}
                                    className={`px-3 py-2 border rounded ${
                                        link.active
                                            ? 'bg-blue-500 text-white border-blue-500'
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {employees.data.length === 0 && (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No employees found</h3>
                            <p className="text-muted-foreground">
                                {filters.search || filters.department_id || filters.role_id || filters.status
                                    ? 'Try adjusting your search criteria.'
                                    : 'No employees have been added yet.'}
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}