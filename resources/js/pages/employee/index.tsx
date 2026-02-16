import { Head, Link } from '@inertiajs/react';
import {
    FileText,
    Bell,
    User,
    Clock,
    CheckCircle,
    XCircle,
    Plus,
    Eye,
    Calendar,
    FileText as Document,
    Settings,
    BarChart3,
    MessageSquare,
    Download
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { index as announcementsIndex } from '@/routes/announcements';
import { edit as profile } from '@/routes/profile';
import { index as requestsIndex } from '@/routes/requests';
import { create as createLeaveRequest } from '@/routes/requests/leave';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Employee Self Service',
        href: '/employee',
    },
];

interface EmployeeDashboardProps {
    stats: {
        pendingRequests: number;
        approvedRequests: number;
        rejectedRequests: number;
        totalRequests: number;
    };
    recentRequests: Array<{
        id: number;
        type: string;
        subject: string;
        status: string;
        submitted_at: string;
        can_view: boolean;
    }>;
    recentAnnouncements: Array<{
        id: number;
        title: string;
        content: string;
        published_at: string;
        is_read: boolean;
    }>;
    profile: {
        first_name: string;
        last_name: string;
        employee_code: string;
        department?: string;
        position?: string;
    };
}

export default function EmployeeDashboard({ stats, recentRequests, recentAnnouncements, profile: userProfile }: EmployeeDashboardProps) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
            case 'approved':
                return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
            case 'rejected':
                return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getRequestTypeIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'leave':
                return <Calendar className="w-4 h-4" />;
            case 'document':
                return <Document className="w-4 h-4" />;
            default:
                return <FileText className="w-4 h-4" />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Employee Self Service" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Employee Self Service</h1>
                        <p className="text-muted-foreground mt-2">
                            Manage your requests, view announcements, and track your information
                        </p>
                    </div>
                </div>

                {/* Main Content and Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Quick Stats */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.totalRequests}</div>
                                    <p className="text-xs text-muted-foreground">
                                        All time
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending</CardTitle>
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.pendingRequests}</div>
                                    <p className="text-xs text-muted-foreground">
                                        Awaiting approval
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Approved</CardTitle>
                                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.approvedRequests}</div>
                                    <p className="text-xs text-muted-foreground">
                                        This month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Unread Announcements</CardTitle>
                                    <Bell className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {recentAnnouncements.filter(a => !a.is_read).length}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        New updates
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Recent Requests */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-5 h-5" />
                                        Recent Requests
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={requestsIndex()}>
                                            View All
                                        </Link>
                                    </Button>
                                </CardTitle>
                                <CardDescription>
                                    Track the status of your submitted requests
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {recentRequests.length > 0 ? (
                                    <div className="space-y-4">
                                        {recentRequests.map((request) => (
                                            <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    {getRequestTypeIcon(request.type)}
                                                    <div>
                                                        <p className="font-medium">{request.subject}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {request.type} • Submitted {request.submitted_at ? new Date(request.submitted_at).toLocaleDateString() : 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {getStatusBadge(request.status)}
                                                    {request.can_view && (
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/requests/${request.id}`}>
                                                                <Eye className="w-4 h-4" />
                                                            </Link>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No requests found</p>
                                        <Button className="mt-4" asChild>
                                            <Link href={createLeaveRequest()}>
                                                <Plus className="w-4 h-4 mr-2" />
                                                Submit Your First Request
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Announcements */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Bell className="w-5 h-5" />
                                        Company Announcements
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={announcementsIndex()}>
                                            View All
                                        </Link>
                                    </Button>
                                </CardTitle>
                                <CardDescription>
                                    Stay updated with the latest company news and announcements
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {recentAnnouncements.length > 0 ? (
                                    <div className="space-y-4">
                                        {recentAnnouncements.slice(0, 3).map((announcement) => (
                                            <div key={announcement.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h4 className="font-medium flex items-center gap-2">
                                                            {announcement.title}
                                                            {!announcement.is_read && (
                                                                <Badge variant="secondary" className="text-xs">New</Badge>
                                                            )}
                                                        </h4>
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            {announcement.content.length > 150
                                                                ? announcement.content.substring(0, 150) + '...'
                                                                : announcement.content}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground mt-2">
                                                            {announcement.published_at ? new Date(announcement.published_at).toLocaleDateString() : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">No announcements available</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Profile Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    My Profile
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="font-medium">
                                        {userProfile.first_name} {userProfile.last_name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {userProfile.employee_code}
                                    </p>
                                </div>
                                <Separator />
                                <div className="space-y-2">
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Department:</span>
                                        <p className="text-sm">{userProfile.department || 'Not assigned'}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-muted-foreground">Position:</span>
                                        <p className="text-sm">{userProfile.position || 'Not assigned'}</p>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href={profile()}>
                                        <Settings className="w-4 h-4 mr-2" />
                                        Manage Profile
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Plus className="h-5 w-5" />
                                    Submit Requests
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button className="w-full justify-start" asChild>
                                    <Link href={createLeaveRequest()}>
                                        <Calendar className="w-4 h-4 mr-2" />
                                        Leave Request
                                    </Link>
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <Document className="w-4 h-4 mr-2" />
                                    Document Request
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <MessageSquare className="w-4 h-4 mr-2" />
                                    General Request
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Request Status Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Request Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-yellow-500" />
                                            <span className="text-sm">Pending</span>
                                        </div>
                                        <Badge variant="secondary">{stats.pendingRequests}</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-500" />
                                            <span className="text-sm">Approved</span>
                                        </div>
                                        <Badge variant="default" className="bg-green-100 text-green-800">
                                            {stats.approvedRequests}
                                        </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <XCircle className="w-4 h-4 text-red-500" />
                                            <span className="text-sm">Rejected</span>
                                        </div>
                                        <Badge variant="destructive">{stats.rejectedRequests}</Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Links */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Links</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                                    <Link href={requestsIndex()}>
                                        <FileText className="w-4 h-4 mr-2" />
                                        All My Requests
                                    </Link>
                                </Button>
                                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                                    <Link href={announcementsIndex()}>
                                        <Bell className="w-4 h-4 mr-2" />
                                        All Announcements
                                    </Link>
                                </Button>
                                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                                    <Link href={profile()}>
                                        <User className="w-4 h-4 mr-2" />
                                        Profile Settings
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}