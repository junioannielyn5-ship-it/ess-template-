import { Head, Link } from '@inertiajs/react';
import { format } from 'date-fns';
import { Edit, Eye, Plus, Search, Filter, RotateCcw, Archive } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { index, create, edit, show } from '@/routes/requests';

interface Request {
    request_id: number;
    subject: string;
    status: string;
    created_at: string;
    submitted_at?: string;
    request_type: {
        type_name: string;
    };
}

interface RequestType {
    request_type_id: number;
    type_name: string;
}

interface Filters {
    search?: string;
    status?: string;
    type?: string;
}

interface IndexProps {
    requests: {
        data: Request[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    requestTypes: RequestType[];
    filters: Filters;
}

const statusColors = {
    draft: 'secondary',
    submitted: 'default',
    pending: 'outline',
    approved: 'default',
    rejected: 'destructive',
    cancelled: 'secondary',
    completed: 'secondary',
} as const;

const statusLabels = {
    draft: 'Draft',
    submitted: 'Submitted',
    pending: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    completed: 'Completed',
};

export default function Index({ requests, requestTypes, filters }: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [type, setType] = useState(filters.type || 'all');

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (status && status !== 'all') params.set('status', status);
        if (type && type !== 'all') params.set('type', type);
        window.location.href = `${index.url()}?${params.toString()}`;
    };

    const handleReset = () => {
        setSearch('');
        setStatus('all');
        setType('all');
        window.location.href = index.url();
    };

    // Group requests by status
    const draftRequests = (requests?.data ?? []).filter(r => r.status === 'draft');
    const activeRequests = (requests?.data ?? []).filter(r => ['submitted', 'pending'].includes(r.status));
    const completedRequests = (requests?.data ?? []).filter(r => ['approved', 'rejected', 'cancelled', 'completed'].includes(r.status));

    return (
        <>
            <Head title="My Requests" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">My Requests</h1>
                    <Button asChild>
                        <Link href={create.url()}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Request
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                                <Input
                                    placeholder="Search by subject..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="submitted">Submitted</SelectItem>
                                    <SelectItem value="pending">Pending Approval</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    {(requestTypes ?? []).map((rt) => (
                                        <SelectItem key={rt.request_type_id} value={rt.request_type_id.toString()}>
                                            {rt.type_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Button type="submit" size="sm">
                                    <Search className="mr-2 h-4 w-4" />
                                    Apply Filters
                                </Button>
                                <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                                    <RotateCcw className="h-4 w-4" />
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Draft Requests */}
                {draftRequests.length > 0 && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Badge variant="secondary">Draft</Badge>
                            Drafts ({draftRequests.length})
                        </h2>
                        <div className="grid gap-4">
                            {draftRequests.map((request) => (
                                <Card key={request.request_id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{request.subject}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {request.request_type?.type_name ?? 'Unknown'} • Saved {format(new Date(request.created_at), 'MMM d, yyyy')}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={edit.url(request.request_id)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={show.url(request.request_id)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Active Requests */}
                {activeRequests.length > 0 && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Active Requests ({activeRequests.length})</h2>
                        <div className="grid gap-4">
                            {activeRequests.map((request) => (
                                <Card key={request.request_id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{request.subject}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {request.request_type?.type_name ?? 'Unknown'} • Submitted {request.submitted_at ? format(new Date(request.submitted_at), 'MMM d, yyyy') : 'Recently'}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={statusColors[request.status as keyof typeof statusColors] || 'secondary'}>
                                                    {statusLabels[request.status as keyof typeof statusLabels] || request.status}
                                                </Badge>
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={show.url(request.request_id)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Completed Requests */}
                {completedRequests.length > 0 && (
                    <div>
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Archive className="h-4 w-4" />
                            Archive ({completedRequests.length})
                        </h2>
                        <div className="grid gap-4">
                            {completedRequests.map((request) => (
                                <Card key={request.request_id} className="opacity-75 hover:opacity-100 transition-opacity">
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{request.subject}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {request.request_type?.type_name ?? 'Unknown'} • Submitted {request.submitted_at ? format(new Date(request.submitted_at), 'MMM d, yyyy') : 'N/A'}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={statusColors[request.status as keyof typeof statusColors] || 'secondary'}>
                                                    {statusLabels[request.status as keyof typeof statusLabels] || request.status}
                                                </Badge>
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={show.url(request.request_id)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {(requests?.data ?? []).length === 0 && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <p className="text-muted-foreground mb-4">No requests found</p>
                            <Button asChild>
                                <Link href={create.url()}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create Your First Request
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}