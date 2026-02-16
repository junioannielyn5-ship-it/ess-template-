import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Leave Request',
        href: '/requests/leave',
    },
];

interface LeaveRequestProps {
    leaveTypes: Array<{
        value: string;
        label: string;
    }>;
}

export default function LeaveRequest({ leaveTypes }: LeaveRequestProps) {
    const { data, setData, post, processing, errors } = useForm({
        leave_type: '',
        start_date: '',
        end_date: '',
        duration_days: '',
        reason: '',
        contact_during_leave: '',
        emergency_contact: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/requests/leave', {
            onSuccess: () => {
                // Handle success
            },
        });
    };

    const calculateDuration = () => {
        if (data.start_date && data.end_date) {
            const start = new Date(data.start_date);
            const end = new Date(data.end_date);
            const diffTime = Math.abs(end.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            setData('duration_days', diffDays.toString());
        }
    };

    const handleDateChange = (field: 'start_date' | 'end_date', value: string) => {
        setData(field, value);
        // Calculate duration when both dates are set
        if (field === 'start_date' && data.end_date) {
            calculateDuration();
        } else if (field === 'end_date' && data.start_date) {
            calculateDuration();
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Leave Request" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Leave Request</h1>
                        <p className="text-muted-foreground">
                            Submit a new leave request for approval
                        </p>
                    </div>
                </div>

                {/* Form */}
                <div className="max-w-2xl">
                    <Card>
                        <CardHeader>
                            <CardTitle>Leave Details</CardTitle>
                            <CardDescription>
                                Fill in the information for your leave request (all fields are optional)
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Leave Type */}
                                <div className="space-y-2">
                                    <Label htmlFor="leave_type">Leave Type</Label>
                                    <Select
                                        value={data.leave_type}
                                        onValueChange={(value) => setData('leave_type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select leave type (optional)" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(leaveTypes ?? []).map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.leave_type && (
                                        <p className="text-sm text-red-600">{errors.leave_type}</p>
                                    )}
                                </div>

                                {/* Date Range */}
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Start Date */}
                                    <div className="space-y-2">
                                        <Label htmlFor="start_date">Start Date</Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={data.start_date}
                                            onChange={(e) => handleDateChange('start_date', e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                        />
                                        {errors.start_date && (
                                            <p className="text-sm text-red-600">{errors.start_date}</p>
                                        )}
                                    </div>

                                    {/* End Date */}
                                    <div className="space-y-2">
                                        <Label htmlFor="end_date">End Date</Label>
                                        <Input
                                            id="end_date"
                                            type="date"
                                            value={data.end_date}
                                            onChange={(e) => handleDateChange('end_date', e.target.value)}
                                            min={data.start_date || new Date().toISOString().split('T')[0]}
                                        />
                                        {errors.end_date && (
                                            <p className="text-sm text-red-600">{errors.end_date}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Duration */}
                                <div className="space-y-2">
                                    <Label htmlFor="duration_days">Duration (Days)</Label>
                                    <Input
                                        id="duration_days"
                                        type="number"
                                        value={data.duration_days}
                                        readOnly
                                        placeholder="Auto-calculated"
                                    />
                                </div>

                                {/* Reason */}
                                <div className="space-y-2">
                                    <Label htmlFor="reason">Reason for Leave</Label>
                                    <Textarea
                                        id="reason"
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        placeholder="Please provide details about your leave request (optional)"
                                        rows={4}
                                    />
                                    {errors.reason && (
                                        <p className="text-sm text-red-600">{errors.reason}</p>
                                    )}
                                </div>

                                {/* Contact Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Contact Information</h3>

                                    <div className="space-y-2">
                                        <Label htmlFor="contact_during_leave">Contact During Leave</Label>
                                        <Input
                                            id="contact_during_leave"
                                            type="tel"
                                            value={data.contact_during_leave}
                                            onChange={(e) => setData('contact_during_leave', e.target.value)}
                                            placeholder="Phone number where you can be reached"
                                        />
                                        {errors.contact_during_leave && (
                                            <p className="text-sm text-red-600">{errors.contact_during_leave}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="emergency_contact">Emergency Contact</Label>
                                        <Input
                                            id="emergency_contact"
                                            value={data.emergency_contact}
                                            onChange={(e) => setData('emergency_contact', e.target.value)}
                                            placeholder="Name and phone number of emergency contact"
                                        />
                                        {errors.emergency_contact && (
                                            <p className="text-sm text-red-600">{errors.emergency_contact}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="flex gap-4 pt-6">
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Submitting...' : 'Submit Request'}
                                    </Button>
                                    <Button type="button" variant="outline">
                                        Save as Draft
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}