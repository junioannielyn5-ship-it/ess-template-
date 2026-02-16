import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'HR Dashboard',
        href: '/hr',
    },
    {
        title: 'Attendance Management',
        href: '/hr/attendance',
    },
    {
        title: 'Create Attendance Record',
        href: '/hr/attendance/create',
    },
];

interface CreateAttendanceProps {
    employees: Array<{
        value: number;
        label: string;
    }>;
}

export default function CreateAttendance({ employees }: CreateAttendanceProps) {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData);

        router.post('/hr/attendance', data, {
            onSuccess: () => {
                // Redirect handled by controller
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Attendance Record" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/attendance">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Attendance
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold">Create Attendance Record</h1>
                            <p className="text-muted-foreground">
                                Add a new attendance record for an employee
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Attendance Details
                        </CardTitle>
                        <CardDescription>
                            Enter the attendance information for the employee
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="employee_id">Employee *</Label>
                                    <Select name="employee_id" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select an employee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {employees.map((employee) => (
                                                <SelectItem key={employee.value} value={employee.value.toString()}>
                                                    {employee.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        name="date"
                                        type="date"
                                        required
                                        defaultValue={new Date().toISOString().split('T')[0]}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="clock_in">Clock In</Label>
                                    <Input
                                        id="clock_in"
                                        name="clock_in"
                                        type="time"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="clock_out">Clock Out</Label>
                                    <Input
                                        id="clock_out"
                                        name="clock_out"
                                        type="time"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status *</Label>
                                    <Select name="status" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="present">Present</SelectItem>
                                            <SelectItem value="absent">Absent</SelectItem>
                                            <SelectItem value="late">Late</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Button variant="outline" asChild>
                                    <Link href="/hr/attendance">Cancel</Link>
                                </Button>
                                <Button type="submit">Create Attendance Record</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}