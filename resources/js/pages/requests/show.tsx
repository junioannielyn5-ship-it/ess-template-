import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle, Clock, Edit, FileText, User, XCircle } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { index, edit } from '@/routes/requests';

interface Request {
    request_id: number;
    subject: string;
    description: string;
    status: string;
    created_at: string;
    submitted_at?: string;
    last_updated_at: string;
    completed_at?: string;
    request_type: {
        type_name: string;
    };
    employee: {
        first_name: string;
        last_name: string;
        employee_id: string;
    };
    details: Array<{
        field_name: string;
        field_value: string;
    }>;
    attachments: Array<{
        attachment_id: number;
        file_name: string;
        file_path: string;
        uploaded_at: string;
    }>;
    approval_workflow: Array<{
        approval_workflow_id: number;
        action: string;
        remarks?: string;
        approval_level: number;
        created_at: string;
        approver: {
            first_name: string;
            last_name: string;
        };
    }>;
}

interface Auth {
    user: {
        id: number;
        is_hr_admin: boolean;
        is_system_admin: boolean;
    };
}

interface ShowProps {
    request: Request;
    auth: Auth;
}

const statusConfig = {
    draft: { color: 'secondary', icon: FileText, label: 'Draft' },
    submitted: { color: 'default', icon: Clock, label: 'Submitted' },
    pending: { color: 'warning', icon: Clock, label: 'Pending Approval' },
    approved: { color: 'success', icon: CheckCircle, label: 'Approved' },
    rejected: { color: 'destructive', icon: XCircle, label: 'Rejected' },
    cancelled: { color: 'secondary', icon: XCircle, label: 'Cancelled' },
    completed: { color: 'success', icon: CheckCircle, label: 'Completed' },
};

export default function Show({ request }: ShowProps) {
    const { auth } = usePage<{ auth: { user: { employee_id?: string; is_hr_admin: boolean; role?: { role_name: string } } } }>().props;

    const statusInfo = statusConfig[request.status as keyof typeof statusConfig] || statusConfig.draft;
    const StatusIcon = statusInfo.icon;

    const canEdit = request.status === 'draft' && request.employee.employee_id === auth.user.employee_id;
    const canSubmit = request.status === 'draft' && request.employee.employee_id === auth.user.employee_id;
    const canCancel = ['submitted', 'pending'].includes(request.status) && request.employee.employee_id === auth.user.employee_id;
    const canApprove = ['pending'].includes(request.status) && (auth.user.is_hr_admin || auth.user.role?.role_name === 'Manager');
    const canReject = canApprove;

    return (
        <>
            <Head title={`Request #${request.request_id}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button asChild variant="outline" size="sm">
                            <Link href={index.url()}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Requests
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">Request #{request.request_id}</h1>
                            <p className="text-muted-foreground">{request.subject}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge variant={statusInfo.color as "default" | "secondary" | "destructive" | "outline" | "warning" | "success"}>
                            <StatusIcon className="mr-1 h-3 w-3" />
                            {statusInfo.label}
                        </Badge>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Request Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Request Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-sm font-medium">Request Type</Label>
                                        <p>{request.request_type.type_name}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Status</Label>
                                        <p className="capitalize">{request.status.replace('_', ' ')}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Submitted By</Label>
                                        <p>{request.employee.first_name} {request.employee.last_name}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Created</Label>
                                        <p>{format(new Date(request.created_at), 'MMM d, yyyy HH:mm')}</p>
                                    </div>
                                    {request.submitted_at && (
                                        <div>
                                            <Label className="text-sm font-medium">Submitted</Label>
                                            <p>{format(new Date(request.submitted_at), 'MMM d, yyyy HH:mm')}</p>
                                        </div>
                                    )}
                                    {request.completed_at && (
                                        <div>
                                            <Label className="text-sm font-medium">Completed</Label>
                                            <p>{format(new Date(request.completed_at), 'MMM d, yyyy HH:mm')}</p>
                                        </div>
                                    )}
                                </div>

                                {request.description && (
                                    <>
                                        <Separator />
                                        <div>
                                            <Label className="text-sm font-medium">Description</Label>
                                            <p className="mt-1 whitespace-pre-wrap">{request.description}</p>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Form Data */}
                        {(request.details ?? []).length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Form Data</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {(request.details ?? []).map((detail) => (
                                            <div key={detail.field_name}>
                                                <Label className="text-sm font-medium capitalize">
                                                    {detail.field_name.replace(/_/g, ' ')}
                                                </Label>
                                                <p className="mt-1">{detail.field_value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Attachments */}
                        {(request.attachments ?? []).length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Attachments</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {(request.attachments ?? []).map((attachment) => (
                                            <div key={attachment.attachment_id} className="flex items-center justify-between p-2 border rounded">
                                                <div className="flex items-center space-x-2">
                                                    <FileText className="h-4 w-4" />
                                                    <span>{attachment.file_name}</span>
                                                </div>
                                                <Button asChild variant="outline" size="sm">
                                                    <a href={attachment.file_path} target="_blank">
                                                        Download
                                                    </a>
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {canEdit && (
                                    <Button asChild className="w-full">
                                        <Link href={edit.url(request.request_id)}>
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit Request
                                        </Link>
                                    </Button>
                                )}

                                {canSubmit && (
                                    <Button
                                        className="w-full"
                                        onClick={() => {
                                            if (confirm('Are you sure you want to submit this request?')) {
                                                // Submit logic
                                            }
                                        }}
                                    >
                                        Submit Request
                                    </Button>
                                )}

                                {canCancel && (
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => {
                                            if (confirm('Are you sure you want to cancel this request?')) {
                                                // Cancel logic
                                            }
                                        }}
                                    >
                                        Cancel Request
                                    </Button>
                                )}

                                {canApprove && (
                                    <Button className="w-full" variant="default">
                                        Approve Request
                                    </Button>
                                )}

                                {canReject && (
                                    <Button className="w-full" variant="destructive">
                                        Reject Request
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Approval History */}
                        {(request.approval_workflow ?? []).length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Approval History</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {(request.approval_workflow ?? []).map((workflow) => (
                                            <div key={workflow.approval_workflow_id} className="border-l-2 border-muted pl-4">
                                                <div className="flex items-center space-x-2">
                                                    <User className="h-4 w-4" />
                                                    <span className="font-medium">
                                                        {workflow.approver.first_name} {workflow.approver.last_name}
                                                    </span>
                                                    <Badge variant={workflow.action === 'approved' ? 'default' : 'destructive'}>
                                                        {workflow.action}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {format(new Date(workflow.created_at), 'MMM d, yyyy HH:mm')}
                                                </p>
                                                {workflow.remarks && (
                                                    <p className="text-sm mt-2">{workflow.remarks}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}