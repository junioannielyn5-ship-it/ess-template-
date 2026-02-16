import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, User, Mail, Lock, MapPin, Phone, Building2, Briefcase, Shield, Calendar, Save, Loader2 } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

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

interface CreateEmployeeProps {
    departments: Department[];
    positions: Position[];
    roles: Role[];
}

export default function CreateEmployee({ departments, positions, roles }: CreateEmployeeProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        middle_initial: '',
        last_name: '',
        email: '',
        password: '',
        password_confirmation: '',
        address: '',
        phone: '',
        department_id: '',
        position_id: '',
        role_id: '',
        job_title: '',
        date_of_joining: new Date().toISOString().split('T')[0],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/management/employees', {
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head title="Add New Employee" />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
                <div className="container mx-auto px-4 py-8 max-w-4xl">
                    {/* Header */}
                    <div className="mb-8">
                        <Link
                            href="/management"
                            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Employee Directory
                        </Link>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                            Add New Employee
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Create a new employee account with all required information
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Personal Information */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                            <CardHeader className="space-y-1 pb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                        <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Personal Information</CardTitle>
                                        <CardDescription>Basic details about the employee</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name" className="text-sm font-medium">
                                            First Name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="first_name"
                                            type="text"
                                            value={data.first_name}
                                            onChange={(e) => setData('first_name', e.target.value)}
                                            placeholder="Juan"
                                            className={`h-11 transition-all ${errors.first_name ? 'border-red-500 focus:ring-red-500' : 'focus:ring-primary'}`}
                                        />
                                        {errors.first_name && (
                                            <p className="text-sm text-red-500">{errors.first_name}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="middle_initial" className="text-sm font-medium">
                                            Middle Initial
                                        </Label>
                                        <Input
                                            id="middle_initial"
                                            type="text"
                                            value={data.middle_initial}
                                            onChange={(e) => setData('middle_initial', e.target.value.toUpperCase())}
                                            placeholder="D"
                                            maxLength={5}
                                            className="h-11"
                                        />
                                        {errors.middle_initial && (
                                            <p className="text-sm text-red-500">{errors.middle_initial}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="last_name" className="text-sm font-medium">
                                            Last Name <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="last_name"
                                            type="text"
                                            value={data.last_name}
                                            onChange={(e) => setData('last_name', e.target.value)}
                                            placeholder="Dela Cruz"
                                            className={`h-11 transition-all ${errors.last_name ? 'border-red-500 focus:ring-red-500' : 'focus:ring-primary'}`}
                                        />
                                        {errors.last_name && (
                                            <p className="text-sm text-red-500">{errors.last_name}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Phone className="w-4 h-4 text-muted-foreground" />
                                                Phone Number
                                            </div>
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="+63 912 345 6789"
                                            className="h-11"
                                        />
                                        {errors.phone && (
                                            <p className="text-sm text-red-500">{errors.phone}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="date_of_joining" className="text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                                Date of Joining
                                            </div>
                                        </Label>
                                        <Input
                                            id="date_of_joining"
                                            type="date"
                                            value={data.date_of_joining}
                                            onChange={(e) => setData('date_of_joining', e.target.value)}
                                            className="h-11"
                                        />
                                        {errors.date_of_joining && (
                                            <p className="text-sm text-red-500">{errors.date_of_joining}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-muted-foreground" />
                                            Address
                                        </div>
                                    </Label>
                                    <Textarea
                                        id="address"
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                        placeholder="123 Main Street, Barangay, City, Province"
                                        rows={3}
                                        className="resize-none"
                                    />
                                    {errors.address && (
                                        <p className="text-sm text-red-500">{errors.address}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Account Information */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                            <CardHeader className="space-y-1 pb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                                        <Mail className="w-5 h-5 text-green-600 dark:text-green-400" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Account Information</CardTitle>
                                        <CardDescription>Login credentials for the employee</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-sm font-medium">
                                        Email Address <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="juan.delacruz@company.com"
                                            className={`h-11 pl-10 transition-all ${errors.email ? 'border-red-500 focus:ring-red-500' : 'focus:ring-primary'}`}
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-sm text-red-500">{errors.email}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-sm font-medium">
                                            Password <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="password"
                                                type="password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                placeholder="••••••••"
                                                className={`h-11 pl-10 transition-all ${errors.password ? 'border-red-500 focus:ring-red-500' : 'focus:ring-primary'}`}
                                            />
                                        </div>
                                        {errors.password && (
                                            <p className="text-sm text-red-500">{errors.password}</p>
                                        )}
                                        <p className="text-xs text-muted-foreground">
                                            Minimum 8 characters with at least one uppercase, lowercase, and number
                                        </p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password_confirmation" className="text-sm font-medium">
                                            Confirm Password <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                id="password_confirmation"
                                                type="password"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                placeholder="••••••••"
                                                className="h-11 pl-10"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Work Information */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                            <CardHeader className="space-y-1 pb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                        <Briefcase className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Work Information</CardTitle>
                                        <CardDescription>Department, position, and role assignment</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="department_id" className="text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Building2 className="w-4 h-4 text-muted-foreground" />
                                                Department <span className="text-red-500">*</span>
                                            </div>
                                        </Label>
                                        <Select
                                            value={data.department_id}
                                            onValueChange={(value) => setData('department_id', value)}
                                        >
                                            <SelectTrigger className={`h-11 ${errors.department_id ? 'border-red-500' : ''}`}>
                                                <SelectValue placeholder="Select department" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {departments.map((dept) => (
                                                    <SelectItem
                                                        key={dept.department_id}
                                                        value={dept.department_id.toString()}
                                                    >
                                                        {dept.department_name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.department_id && (
                                            <p className="text-sm text-red-500">{errors.department_id}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="position_id" className="text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="w-4 h-4 text-muted-foreground" />
                                                Position
                                            </div>
                                        </Label>
                                        <Select
                                            value={data.position_id}
                                            onValueChange={(value) => setData('position_id', value)}
                                        >
                                            <SelectTrigger className="h-11">
                                                <SelectValue placeholder="Select position" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {positions.map((pos) => (
                                                    <SelectItem
                                                        key={pos.position_id}
                                                        value={pos.position_id.toString()}
                                                    >
                                                        {pos.position_name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.position_id && (
                                            <p className="text-sm text-red-500">{errors.position_id}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="role_id" className="text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4 text-muted-foreground" />
                                                System Role <span className="text-red-500">*</span>
                                            </div>
                                        </Label>
                                        <Select
                                            value={data.role_id}
                                            onValueChange={(value) => setData('role_id', value)}
                                        >
                                            <SelectTrigger className={`h-11 ${errors.role_id ? 'border-red-500' : ''}`}>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {roles.map((role) => (
                                                    <SelectItem
                                                        key={role.role_id}
                                                        value={role.role_id.toString()}
                                                    >
                                                        {role.role_name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.role_id && (
                                            <p className="text-sm text-red-500">{errors.role_id}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="job_title" className="text-sm font-medium">
                                            Job Title
                                        </Label>
                                        <Input
                                            id="job_title"
                                            type="text"
                                            value={data.job_title}
                                            onChange={(e) => setData('job_title', e.target.value)}
                                            placeholder="Software Engineer"
                                            className="h-11"
                                        />
                                        {errors.job_title && (
                                            <p className="text-sm text-red-500">{errors.job_title}</p>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submit Section */}
                        <div className="flex items-center justify-end gap-4 pt-4">
                            <Link href="/management">
                                <Button type="button" variant="outline" className="h-11 px-6">
                                    Cancel
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-11 px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating Employee...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Create Employee
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Error Summary */}
                        {Object.keys(errors).length > 0 && (
                            <Card className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                                <CardContent className="pt-4">
                                    <p className="text-sm font-medium text-red-600 dark:text-red-400">
                                        Please correct the following errors:
                                    </p>
                                    <ul className="mt-2 text-sm text-red-600 dark:text-red-400 list-disc list-inside">
                                        {Object.entries(errors).map(([key, message]) => (
                                            <li key={key}>{message as string}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}
                    </form>
                </div>
            </div>
        </>
    );
}
