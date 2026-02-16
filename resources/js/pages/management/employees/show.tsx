import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Mail, Phone, MapPin, Building2, Briefcase, Shield, Calendar, User, Hash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface Employee {
    employee_id: number;
    employee_code: string;
    first_name: string;
    middle_initial?: string;
    last_name: string;
    full_name: string;
    email?: string;
    phone?: string;
    address?: string;
    department_id?: number;
    department?: { department_name: string } | null;
    position_id?: number;
    position?: { position_name: string } | null;
    job_title?: string;
    status: string;
    date_of_joining?: string;
    role_id?: number;
    role?: string;
    leave_balance?: number;
    manager?: { employee_id: number; name: string } | null;
    created_at?: string;
    updated_at?: string;
}

interface ShowEmployeeProps {
    employee: Employee;
}

export default function ShowEmployee({ employee }: ShowEmployeeProps) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-100 text-green-800">Active</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Inactive</Badge>;
            case 'terminated':
                return <Badge variant="destructive">Terminated</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <AppLayout>
            <Head title={`Employee - ${employee.full_name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <Link
                            href="/management/employees"
                            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Employees
                        </Link>
                        <h1 className="text-3xl font-bold">{employee.full_name}</h1>
                        <p className="text-muted-foreground mt-1">{employee.employee_code}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {getStatusBadge(employee.status)}
                        <Button asChild variant="outline">
                            <Link href={`/management/employees/${employee.employee_id}/edit`}>
                                Edit Employee
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <InfoRow icon={<Hash className="w-4 h-4" />} label="Employee Code" value={employee.employee_code} />
                            <InfoRow icon={<User className="w-4 h-4" />} label="Full Name" value={employee.full_name} />
                            {employee.email && (
                                <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={employee.email} />
                            )}
                            {employee.phone && (
                                <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={employee.phone} />
                            )}
                            {employee.address && (
                                <InfoRow icon={<MapPin className="w-4 h-4" />} label="Address" value={employee.address} />
                            )}
                        </CardContent>
                    </Card>

                    {/* Work Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="w-5 h-5" />
                                Work Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <InfoRow
                                icon={<Building2 className="w-4 h-4" />}
                                label="Department"
                                value={employee.department?.department_name ?? 'Unassigned'}
                            />
                            <InfoRow
                                icon={<Briefcase className="w-4 h-4" />}
                                label="Position"
                                value={employee.position?.position_name ?? employee.job_title ?? 'Unassigned'}
                            />
                            <InfoRow
                                icon={<Shield className="w-4 h-4" />}
                                label="Role"
                                value={employee.role ?? 'No Role'}
                            />
                            {employee.date_of_joining && (
                                <InfoRow
                                    icon={<Calendar className="w-4 h-4" />}
                                    label="Date of Joining"
                                    value={new Date(employee.date_of_joining).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                />
                            )}
                            {employee.leave_balance !== undefined && (
                                <InfoRow label="Leave Balance" value={`${employee.leave_balance} days`} />
                            )}
                            {employee.manager && (
                                <InfoRow label="Manager" value={employee.manager.name} />
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

function InfoRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            {icon && <span className="mt-0.5 text-muted-foreground">{icon}</span>}
            <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="text-sm">{value}</p>
            </div>
        </div>
    );
}
