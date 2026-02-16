import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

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

interface Employee {
    employee_id: number;
    full_name: string;
}

interface CreateEmployeeProps {
    departments: Department[];
    positions: Position[];
    roles: Role[];
    managers: Employee[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Employees', href: '/hr/employees' },
    { title: 'Add Employee', href: '/hr/employees/create' },
];

export default function CreateEmployee({ departments, positions, roles, managers }: CreateEmployeeProps) {
    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        employee_code: '',
        job_title: '',
        department_id: '',
        position_id: '',
        role_id: '',
        manager_id: '',
        date_of_joining: '',
        address: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/hr/employees', {
            onSuccess: () => {
                // Redirect handled by controller
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add Employee - HR" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/hr/employees">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Add New Employee</h1>
                        <p className="text-muted-foreground">
                            Create a new employee record and user account
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Personal Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UserPlus className="h-5 w-5" />
                                    Personal Information
                                </CardTitle>
                                <CardDescription>
                                    Basic employee details
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="first_name">First Name *</Label>
                                        <Input
                                            id="first_name"
                                            value={form.data.first_name}
                                            onChange={(e) => form.setData('first_name', e.target.value)}
                                            required
                                        />
                                        {form.errors.first_name && (
                                            <p className="text-sm text-red-500 mt-1">{form.errors.first_name}</p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="last_name">Last Name *</Label>
                                        <Input
                                            id="last_name"
                                            value={form.data.last_name}
                                            onChange={(e) => form.setData('last_name', e.target.value)}
                                            required
                                        />
                                        {form.errors.last_name && (
                                            <p className="text-sm text-red-500 mt-1">{form.errors.last_name}</p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="email">Email Address *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        required
                                    />
                                    {form.errors.email && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.email}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        value={form.data.phone}
                                        onChange={(e) => form.setData('phone', e.target.value)}
                                    />
                                    {form.errors.phone && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.phone}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        value={form.data.address}
                                        onChange={(e) => form.setData('address', e.target.value)}
                                    />
                                    {form.errors.address && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.address}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Employment Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Employment Information</CardTitle>
                                <CardDescription>
                                    Job-related details
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="employee_code">Employee Code *</Label>
                                    <Input
                                        id="employee_code"
                                        value={form.data.employee_code}
                                        onChange={(e) => form.setData('employee_code', e.target.value)}
                                        placeholder="e.g., EMP-001"
                                        required
                                    />
                                    {form.errors.employee_code && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.employee_code}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="job_title">Job Title</Label>
                                    <Input
                                        id="job_title"
                                        value={form.data.job_title}
                                        onChange={(e) => form.setData('job_title', e.target.value)}
                                    />
                                    {form.errors.job_title && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.job_title}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="department_id">Department *</Label>
                                    <Select 
                                        value={form.data.department_id} 
                                        onValueChange={(val) => form.setData('department_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select department" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {departments.map((dept) => (
                                                <SelectItem key={dept.department_id} value={String(dept.department_id)}>
                                                    {dept.department_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.department_id && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.department_id}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="position_id">Position *</Label>
                                    <Select 
                                        value={form.data.position_id} 
                                        onValueChange={(val) => form.setData('position_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select position" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {positions.map((pos) => (
                                                <SelectItem key={pos.position_id} value={String(pos.position_id)}>
                                                    {pos.position_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.position_id && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.position_id}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="role_id">System Role *</Label>
                                    <Select 
                                        value={form.data.role_id} 
                                        onValueChange={(val) => form.setData('role_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {roles.map((role) => (
                                                <SelectItem key={role.role_id} value={String(role.role_id)}>
                                                    {role.role_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.role_id && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.role_id}</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="manager_id">Reports To</Label>
                                    <Select 
                                        value={form.data.manager_id} 
                                        onValueChange={(val) => form.setData('manager_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select manager" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">No Manager</SelectItem>
                                            {managers.map((mgr) => (
                                                <SelectItem key={mgr.employee_id} value={String(mgr.employee_id)}>
                                                    {mgr.full_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="date_of_joining">Date of Joining *</Label>
                                    <Input
                                        id="date_of_joining"
                                        type="date"
                                        value={form.data.date_of_joining}
                                        onChange={(e) => form.setData('date_of_joining', e.target.value)}
                                        required
                                    />
                                    {form.errors.date_of_joining && (
                                        <p className="text-sm text-red-500 mt-1">{form.errors.date_of_joining}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4 mt-6">
                        <Link href="/hr/employees">
                            <Button variant="outline" type="button">
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={form.processing}>
                            <Save className="h-4 w-4 mr-2" />
                            {form.processing ? 'Saving...' : 'Save Employee'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
