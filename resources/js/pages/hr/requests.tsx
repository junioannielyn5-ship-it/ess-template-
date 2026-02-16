import { Head, Link, router } from '@inertiajs/react';
import { 
    Search, 
    Filter, 
    Clock, 
    CheckCircle, 
    XCircle, 
    Eye,
    ArrowLeft,
    ClipboardCheck,
    Calendar,
    User
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Request {
    request_id: number;
    request_code: string;
    request_type: string;
    subject: string;
    status: string;
    priority: string;
    submitted_at: string;
    employee: {
        full_name: string;
        employee_code: string;
        department: string;
    };
    current_approver: string | null;
    days_pending: number;
}

interface RequestType {
    request_type_id: number;
    type_name: string;
}

interface RequestsPageProps {
    requests: {
        data: Request[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    requestTypes: RequestType[];
    stats: {
        pending: number;
        approved_today: number;
        rejected_today: number;
        avg_processing_time: number;
    };
    filters: {
        search?: string;
        status?: string;
        request_type_id?: string;
        priority?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Request Queue', href: '/hr/requests' },
];

export default function RequestsPage({ requests, requestTypes, stats, filters }: RequestsPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [typeFilter, setTypeFilter] = useState(filters.request_type_id || 'all');
    const [priorityFilter, setPriorityFilter] = useState(filters.priority || 'all');
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [actionDialogOpen, setActionDialogOpen] = useState(false);
    const [action, setAction] = useState<'approve' | 'reject' | null>(null);
    const [comments, setComments] = useState('');

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (typeFilter !== 'all') params.set('request_type_id', typeFilter);
        if (priorityFilter !== 'all') params.set('priority', priorityFilter);
        
        router.get('/hr/requests' + (params.toString() ? '?' + params.toString() : ''));
    };

    const handleClearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setTypeFilter('all');
        setPriorityFilter('all');
        router.get('/hr/requests');
    };

    const openActionDialog = (request: Request, actionType: 'approve' | 'reject') => {
        setSelectedRequest(request);
        setAction(actionType);
        setComments('');
        setActionDialogOpen(true);
    };

    const handleAction = () => {
        if (!selectedRequest || !action) return;
        
        router.post(`/hr/requests/${selectedRequest.request_id}/${action}`, {
            comments,
        }, {
            onSuccess: () => {
                setActionDialogOpen(false);
                setSelectedRequest(null);
                setAction(null);
                setComments('');
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
            case 'submitted':
                return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
            case 'approved':
                return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
            case 'rejected':
                return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
            case 'in_review':
                return <Badge className="bg-blue-500">In Review</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getPriorityBadge = (priority: string) => {
        switch (priority) {
            case 'high':
                return <Badge variant="destructive">High</Badge>;
            case 'medium':
                return <Badge className="bg-yellow-500">Medium</Badge>;
            case 'low':
                return <Badge variant="outline">Low</Badge>;
            default:
                return <Badge variant="outline">{priority}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Request Queue - HR" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/hr">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold">Request Queue</h1>
                            <p className="text-muted-foreground">
                                Review and process employee requests
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
                            <p className="text-xs text-muted-foreground">Awaiting action</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved Today</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.approved_today}</div>
                            <p className="text-xs text-muted-foreground">Successfully processed</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Rejected Today</CardTitle>
                            <XCircle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.rejected_today}</div>
                            <p className="text-xs text-muted-foreground">Declined requests</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Processing</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.avg_processing_time}h</div>
                            <p className="text-xs text-muted-foreground">Average turnaround</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-5">
                            <div className="md:col-span-2">
                                <Input
                                    placeholder="Search by request code, subject, or employee..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                />
                            </div>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="in_review">In Review</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    {requestTypes.map((type) => (
                                        <SelectItem key={type.request_type_id} value={String(type.request_type_id)}>
                                            {type.type_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Priorities" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Priorities</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <Button onClick={handleSearch}>
                                <Search className="h-4 w-4 mr-2" />
                                Search
                            </Button>
                            <Button variant="outline" onClick={handleClearFilters}>
                                Clear Filters
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardCheck className="h-5 w-5" />
                            All Requests ({requests.total})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Request</TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Days Pending</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No requests found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    requests.data.map((request) => (
                                        <TableRow key={request.request_id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{request.subject}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {request.request_code}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <div className="font-medium">{request.employee.full_name}</div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {request.employee.department}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>{request.request_type}</TableCell>
                                            <TableCell>{getPriorityBadge(request.priority)}</TableCell>
                                            <TableCell>{getStatusBadge(request.status)}</TableCell>
                                            <TableCell>
                                                <span className={request.days_pending > 3 ? 'text-red-600 font-medium' : ''}>
                                                    {request.days_pending} days
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link href={`/requests/${request.request_id}`}>
                                                        <Button variant="outline" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    {(request.status === 'pending' || request.status === 'submitted') && (
                                                        <>
                                                            <Button 
                                                                size="sm" 
                                                                className="bg-green-500 hover:bg-green-600"
                                                                onClick={() => openActionDialog(request, 'approve')}
                                                            >
                                                                <CheckCircle className="h-4 w-4" />
                                                            </Button>
                                                            <Button 
                                                                size="sm" 
                                                                variant="destructive"
                                                                onClick={() => openActionDialog(request, 'reject')}
                                                            >
                                                                <XCircle className="h-4 w-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {requests.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing {(requests.current_page - 1) * requests.per_page + 1} to{' '}
                            {Math.min(requests.current_page * requests.per_page, requests.total)} of{' '}
                            {requests.total} requests
                        </p>
                        <div className="flex gap-2">
                            {requests.links.map((link, index) => (
                                <Button
                                    key={index}
                                    variant={link.active ? 'default' : 'outline'}
                                    size="sm"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url)}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Approve/Reject Dialog */}
            <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {action === 'approve' ? 'Approve Request' : 'Reject Request'}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedRequest && (
                                <>
                                    You are about to {action} request <strong>{selectedRequest.request_code}</strong> 
                                    from <strong>{selectedRequest.employee.full_name}</strong>.
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="comments">Comments {action === 'reject' && '(Required)'}</Label>
                            <Textarea
                                id="comments"
                                placeholder={action === 'approve' ? 'Optional comments...' : 'Please provide a reason for rejection...'}
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                rows={4}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleAction}
                            className={action === 'approve' ? 'bg-green-500 hover:bg-green-600' : ''}
                            variant={action === 'reject' ? 'destructive' : 'default'}
                            disabled={action === 'reject' && !comments.trim()}
                        >
                            {action === 'approve' ? 'Approve' : 'Reject'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
