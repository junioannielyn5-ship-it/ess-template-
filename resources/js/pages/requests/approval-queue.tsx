import { Head, Link, router } from '@inertiajs/react';
import { format } from 'date-fns';
import { Archive, CheckCircle, Clock, Filter, MessageSquare, RotateCcw, XCircle } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { approvalQueue, approve, reject, show } from '@/routes/requests';

interface ApprovalRequest {
    request_id: number;
    subject: string;
    status: string;
    submitted_at: string;
    last_updated_at: string;
    request_type: {
        type_name: string;
    };
    employee: {
        first_name: string;
        last_name: string;
        employee_id: string;
        department: {
            department_name: string;
        };
    };
}

interface ApprovalQueueProps {
    pending_requests: ApprovalRequest[];
    approved_requests: ApprovalRequest[];
    rejected_requests: ApprovalRequest[];
}

const statusConfig = {
    pending: { color: 'warning', icon: Clock, label: 'Pending' },
    approved: { color: 'success', icon: CheckCircle, label: 'Approved' },
    rejected: { color: 'destructive', icon: XCircle, label: 'Rejected' },
};

export default function ApprovalQueue({ 
    pending_requests = [], 
    approved_requests = [], 
    rejected_requests = [] 
}: ApprovalQueueProps) {
    try {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('pending');
    const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
    const [remarks, setRemarks] = useState('');
    const [isApproving, setIsApproving] = useState(false);

    // Ensure arrays are always defined
    const pendingList = pending_requests || [];
    const approvedList = approved_requests || [];
    const rejectedList = rejected_requests || [];

    const handleFilterChange = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (filterStatus) params.append('status', filterStatus);
        router.get(approvalQueue.url(), Object.fromEntries(params));
    };

    const handleReset = () => {
        setSearch('');
        setFilterStatus('pending');
        router.get(approvalQueue.url());
    };

    const handleApprove = (requestId: number) => {
        setIsApproving(true);
        router.post(
            approve.url(requestId),
            {
                remarks: remarks,
            },
            {
                onSuccess: () => {
                    setSelectedRequest(null);
                    setRemarks('');
                    setIsApproving(false);
                },
                onError: () => {
                    setIsApproving(false);
                },
            }
        );
    };

    const handleReject = (requestId: number) => {
        if (!remarks.trim()) {
            alert('Please provide rejection remarks');
            return;
        }
        setIsApproving(true);
        router.post(
            reject.url(requestId),
            {
                remarks: remarks,
            },
            {
                onSuccess: () => {
                    setSelectedRequest(null);
                    setRemarks('');
                    setIsApproving(false);
                },
                onError: () => {
                    setIsApproving(false);
                },
            }
        );
    };

    const getRequestList = () => {
        switch (filterStatus) {
            case 'approved':
                return approvedList;
            case 'rejected':
                return rejectedList;
            default:
                return pendingList;
        }
    };

    const filteredRequests = getRequestList().filter(req => {
        if (!req || !req.employee) return false;
        
        const subject = req.subject || '';
        const firstName = req.employee.first_name || '';
        const lastName = req.employee.last_name || '';
        const typeName = req.request_type?.type_name || '';
        
        const searchTerm = search.toLowerCase();
        return subject.toLowerCase().includes(searchTerm) ||
               firstName.toLowerCase().includes(searchTerm) ||
               lastName.toLowerCase().includes(searchTerm) ||
               typeName.toLowerCase().includes(searchTerm);
    });

    const statusInfo = statusConfig[filterStatus as keyof typeof statusConfig] || statusConfig.pending;
    const StatusIcon = statusInfo.icon;

    return (
        <>
            <Head title="Approval Queue" />

            <div className="max-w-6xl mx-auto space-y-6 py-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold">Approval Queue</h1>
                    <p className="text-muted-foreground mt-2">
                        Review and approve or reject pending requests from employees.
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <Clock className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                                <div className="text-3xl font-bold">{pendingList.length}</div>
                                <p className="text-sm text-muted-foreground">Pending Approval</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                                <div className="text-3xl font-bold">{approvedList.length}</div>
                                <p className="text-sm text-muted-foreground">Approved</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <XCircle className="h-8 w-8 mx-auto text-red-500 mb-2" />
                                <div className="text-3xl font-bold">{rejectedList.length}</div>
                                <p className="text-sm text-muted-foreground">Rejected</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Filter className="h-5 w-5" />
                            <span>Filter Requests</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleFilterChange} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <Input
                                        id="search"
                                        placeholder="Search by subject, employee, or type..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-end space-x-2">
                                    <Button type="submit" className="flex-1">
                                        Apply Filters
                                    </Button>
                                    <Button type="button" variant="outline" onClick={handleReset}>
                                        <RotateCcw className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Requests List */}
                {filteredRequests.length > 0 ? (
                    <div className="space-y-4">
                        {filteredRequests.map((req) => (
                            <Card key={req.request_id} className="hover:shadow-md transition-shadow">
                                <CardContent className="pt-6">
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        {/* Request Info */}
                                        <div className="md:col-span-2">
                                            <h3 className="font-semibold text-lg">{req.subject || 'No Subject'}</h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                <span className="font-medium">Request Type:</span> {req.request_type?.type_name || 'Unknown'}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                <span className="font-medium">From:</span> {req.employee ? `${req.employee.first_name || ''} ${req.employee.last_name || ''}`.trim() : 'Unknown Employee'}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                <span className="font-medium">Department:</span> {req.employee?.department?.department_name || 'N/A'}
                                            </p>
                                        </div>

                                        {/* Dates */}
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                                            <p className="text-sm font-medium">
                                                {req.submitted_at ? format(new Date(req.submitted_at), 'MMM d, yyyy') : 'N/A'}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-2">
                                                {req.submitted_at ? format(new Date(req.submitted_at), 'HH:mm') : ''}
                                            </p>
                                        </div>

                                        {/* Status & Actions */}
                                        <div className="flex flex-col space-y-2">
                                            <Badge variant={statusInfo.color as "default" | "secondary" | "destructive" | "outline" | "warning" | "success"}>
                                                <StatusIcon className="mr-1 h-3 w-3" />
                                                {statusInfo.label}
                                            </Badge>

                                            {filterStatus === 'pending' && (
                                                <div className="flex space-x-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => setSelectedRequest(req)}
                                                        className="flex-1"
                                                    >
                                                        Review
                                                    </Button>
                                                </div>
                                            )}

                                            {filterStatus !== 'pending' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    asChild
                                                >
                                                    <Link href={show.url(req.request_id)}>
                                                        View Details
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="pt-6 text-center">
                            <Archive className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold">No requests found</h3>
                            <p className="text-muted-foreground mt-2">
                                {filterStatus === 'pending'
                                    ? 'All pending requests have been processed!'
                                    : `No ${filterStatus} requests to display.`}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Approval Modal */}
                {selectedRequest && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <Card className="w-full max-w-md">
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <MessageSquare className="h-5 w-5" />
                                    <span>Review Request</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="font-medium">{selectedRequest.subject || 'No Subject'}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        From: {selectedRequest.employee ? `${selectedRequest.employee.first_name || ''} ${selectedRequest.employee.last_name || ''}`.trim() : 'Unknown Employee'}
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="remarks">Remarks / Comments</Label>
                                    <Textarea
                                        id="remarks"
                                        placeholder="Enter your remarks or reason for rejection..."
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        rows={4}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        For rejections, please provide clear feedback to the employee.
                                    </p>
                                </div>

                                <div className="flex space-x-2">
                                    <Button
                                        variant="gradientSuccess"
                                        className="flex-1"
                                        onClick={() => handleApprove(selectedRequest.request_id)}
                                        disabled={isApproving}
                                    >
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Approve
                                    </Button>
                                    <Button
                                        variant="gradientDanger"
                                        className="flex-1"
                                        onClick={() => handleReject(selectedRequest.request_id)}
                                        disabled={isApproving || !remarks.trim()}
                                    >
                                        <XCircle className="mr-2 h-4 w-4" />
                                        Reject
                                    </Button>
                                </div>

                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => {
                                        setSelectedRequest(null);
                                        setRemarks('');
                                    }}
                                    disabled={isApproving}
                                >
                                    Cancel
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </>
    );
    } catch (error) {
        console.error('ApprovalQueue component error:', error);
        return (
            <div className="max-w-6xl mx-auto space-y-6 py-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-destructive">Error Loading Approval Queue</h1>
                    <p className="text-muted-foreground mt-2">
                        There was an error loading the approval queue. Please try refreshing the page.
                    </p>
                    <Button 
                        onClick={() => window.location.reload()} 
                        className="mt-4"
                        variant="outline"
                    >
                        Refresh Page
                    </Button>
                </div>
            </div>
        );
    }
}