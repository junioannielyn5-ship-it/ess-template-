import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import {
    Users,
    ClipboardCheck,
    Clock,
    CheckCircle,
    XCircle,
    TrendingUp,
    AlertTriangle,
    BarChart3,
    Eye,
    UserCheck,
    FileText
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { approvalQueue, show } from '@/routes/requests';

interface TeamMember {
    employee_id: number;
    first_name: string;
    last_name: string;
    employee_code: string;
    department: {
        department_name: string;
    };
}

interface PendingRequest {
    request_id: number;
    subject: string;
    status: string;
    submitted_at: string;
    request_type: {
        type_name: string;
    };
    employee: {
        first_name: string;
        last_name: string;
        employee_code: string;
        department: {
            department_name: string;
        };
    };
}

interface RecentAction {
    request_id: number;
    subject: string;
    status: string;
    last_updated_at: string;
    request_type: {
        type_name: string;
    };
    employee: {
        first_name: string;
        last_name: string;
    };
}

interface WorkflowStats {
    pending_approvals: number;
    approved_this_month: number;
    rejected_this_month: number;
    avg_approval_time: number;
}

interface ManagerDashboardProps {
    teamMembers: TeamMember[];
    pendingRequests: PendingRequest[];
    recentActions: RecentAction[];
    workflowStats: WorkflowStats;
}

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
};

const statusIcons = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
};

export default function ManagerDashboard({
    teamMembers,
    pendingRequests,
    recentActions,
    workflowStats
}: ManagerDashboardProps) {
    const getStatusBadge = (status: string) => {
        const StatusIcon = statusIcons[status as keyof typeof statusIcons] || Clock;
        return (
            <Badge variant="outline" className={statusColors[status as keyof typeof statusColors] || statusColors.pending}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const formatApprovalTime = (hours: number) => {
        if (hours < 24) {
            return `${Math.round(hours)}h`;
        }
        return `${Math.round(hours / 24)}d`;
    };

    return (
        <AppLayout>
            <Head title="Manager Dashboard" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manager Dashboard</h1>
                        <p className="text-muted-foreground">
                            Review team requests, monitor activity, and ensure workflow compliance
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={approvalQueue()}>
                            <ClipboardCheck className="w-4 h-4 mr-2" />
                            Approval Queue
                        </Link>
                    </Button>
                </div>

                {/* Stats Overview */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{teamMembers.length}</div>
                            <p className="text-xs text-muted-foreground">
                                Active team members
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{workflowStats.pending_approvals}</div>
                            <p className="text-xs text-muted-foreground">
                                Awaiting your review
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved This Month</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{workflowStats.approved_this_month}</div>
                            <p className="text-xs text-muted-foreground">
                                Requests processed
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Approval Time</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatApprovalTime(workflowStats.avg_approval_time)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Average turnaround
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Pending Requests */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    Pending Approvals
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={approvalQueue()}>
                                        View All
                                    </Link>
                                </Button>
                            </CardTitle>
                            <CardDescription>
                                Requests from your team awaiting approval
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {pendingRequests.length > 0 ? (
                                <div className="space-y-4">
                                    {pendingRequests.slice(0, 5).map((request) => (
                                        <div key={request.request_id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <FileText className="w-4 h-4 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">{request.subject}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {request.employee.first_name} {request.employee.last_name} • {request.request_type.type_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Submitted {format(new Date(request.submitted_at), 'MMM dd, yyyy')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {getStatusBadge(request.status)}
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={show(request.request_id)}>
                                                        <Eye className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No pending approvals</p>
                                    <p className="text-sm text-muted-foreground">All caught up!</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="w-5 h-5" />
                                Recent Activity
                            </CardTitle>
                            <CardDescription>
                                Latest approvals and rejections from your team
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recentActions.length > 0 ? (
                                <div className="space-y-4">
                                    {recentActions.slice(0, 5).map((action) => (
                                        <div key={action.request_id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {getStatusBadge(action.status)}
                                                <div>
                                                    <p className="font-medium">{action.subject}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {action.employee.first_name} {action.employee.last_name}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-muted-foreground">
                                                    {format(new Date(action.last_updated_at), 'MMM dd')}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No recent activity</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Team Members Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Team Overview
                        </CardTitle>
                        <CardDescription>
                            Your direct reports and their current status
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {teamMembers.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {teamMembers.map((member) => (
                                    <div key={member.employee_id} className="flex items-center gap-3 p-3 border rounded-lg">
                                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                            <UserCheck className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                {member.first_name} {member.last_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {member.employee_code} • {member.department?.department_name}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">No team members assigned</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Workflow Compliance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" />
                            Workflow Compliance
                        </CardTitle>
                        <CardDescription>
                            Monitor approval workflow efficiency and compliance
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Approval Rate</span>
                                    <span>
                                        {workflowStats.approved_this_month + workflowStats.rejected_this_month > 0
                                            ? Math.round((workflowStats.approved_this_month / (workflowStats.approved_this_month + workflowStats.rejected_this_month)) * 100)
                                            : 0}%
                                    </span>
                                </div>
                                <Progress
                                    value={workflowStats.approved_this_month + workflowStats.rejected_this_month > 0
                                        ? (workflowStats.approved_this_month / (workflowStats.approved_this_month + workflowStats.rejected_this_month)) * 100
                                        : 0}
                                    className="h-2"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Pending Review</span>
                                    <span>{workflowStats.pending_approvals}</span>
                                </div>
                                <Progress
                                    value={Math.min((workflowStats.pending_approvals / 10) * 100, 100)}
                                    className="h-2"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Monthly Activity</span>
                                    <span>{workflowStats.approved_this_month + workflowStats.rejected_this_month}</span>
                                </div>
                                <Progress
                                    value={Math.min(((workflowStats.approved_this_month + workflowStats.rejected_this_month) / 20) * 100, 100)}
                                    className="h-2"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}