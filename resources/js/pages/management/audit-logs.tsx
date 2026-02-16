import { Head, Link } from '@inertiajs/react';
import { Search, History, User, Clock, ArrowLeft, ArrowRight, FileText, Eye, ChevronDown, ChevronUp, Filter, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { auditLogs as auditLogsRoute } from '@/routes/management';

interface AuditLog {
    audit_id: number;
    user_id: number | null;
    user_name: string;
    user_email: string | null;
    action: string;
    entity: string;
    entity_id: number | null;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    user_agent: string | null;
    timestamp: string;
    formatted_date: string;
    formatted_time: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Filters {
    search?: string;
    action?: string;
    entity?: string;
    user_id?: string;
    date_from?: string;
    date_to?: string;
}

interface AuditLogsProps {
    auditLogs: {
        data: AuditLog[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: PaginationLink[];
    };
    actions: string[];
    entities: string[];
    filters: Filters;
}

export default function AuditLogs({ auditLogs, actions, entities, filters }: AuditLogsProps) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedAction, setSelectedAction] = useState(filters.action || '');
    const [selectedEntity, setSelectedEntity] = useState(filters.entity || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

    const handleSearch = () => {
        const query: Record<string, string> = {};
        if (searchTerm) query.search = searchTerm;
        if (selectedAction && selectedAction !== 'all') query.action = selectedAction;
        if (selectedEntity && selectedEntity !== 'all') query.entity = selectedEntity;
        if (dateFrom) query.date_from = dateFrom;
        if (dateTo) query.date_to = dateTo;

        window.location.href = auditLogsRoute.url({ query });
    };

    const handleReset = () => {
        window.location.href = auditLogsRoute.url();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const getActionBadge = (action: string) => {
        const actionColors: Record<string, string> = {
            create: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            update: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
            delete: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            approve: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
            reject: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
            login: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
            logout: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
        };

        return (
            <Badge className={`${actionColors[action.toLowerCase()] || 'bg-gray-100 text-gray-800'} capitalize font-medium`}>
                {action}
            </Badge>
        );
    };

    const getEntityBadge = (entity: string) => {
        return (
            <Badge variant="outline" className="capitalize">
                {entity.replace(/_/g, ' ')}
            </Badge>
        );
    };

    const formatChanges = (oldValues: Record<string, unknown> | null, newValues: Record<string, unknown> | null) => {
        if (!oldValues && !newValues) return null;

        const changes: { field: string; old: unknown; new: unknown }[] = [];

        if (newValues) {
            Object.keys(newValues).forEach(key => {
                if (key !== 'password' && key !== 'password_confirmation') {
                    changes.push({
                        field: key.replace(/_/g, ' '),
                        old: oldValues?.[key] ?? '—',
                        new: newValues[key] ?? '—',
                    });
                }
            });
        }

        return changes;
    };

    return (
        <>
            <Head title="Audit Logs" />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
                <div className="container mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                                    <History className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <h1 className="text-3xl font-bold">Audit Logs</h1>
                            </div>
                            <p className="text-muted-foreground">
                                Track all system activities including who did what, when, and what changed
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link href="/management">
                                <Button variant="outline">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Management
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <Card className="mb-6 shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">Search & Filter</CardTitle>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowFilters(!showFilters)}
                                >
                                    <Filter className="w-4 h-4 mr-2" />
                                    Advanced Filters
                                    {showFilters ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search by user, entity, or action..."
                                        className="pl-10"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                    />
                                </div>
                                <Button onClick={handleSearch}>Search</Button>
                                <Button variant="outline" onClick={handleReset}>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Reset
                                </Button>
                            </div>

                            {showFilters && (
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t">
                                    <div className="space-y-2">
                                        <Label>Action</Label>
                                        <Select value={selectedAction} onValueChange={setSelectedAction}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Actions" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Actions</SelectItem>
                                                {actions.map((action) => (
                                                    <SelectItem key={action} value={action}>
                                                        {action.charAt(0).toUpperCase() + action.slice(1)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Entity</Label>
                                        <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Entities" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Entities</SelectItem>
                                                {entities.map((entity) => (
                                                    <SelectItem key={entity} value={entity}>
                                                        {entity.replace(/_/g, ' ').charAt(0).toUpperCase() + entity.slice(1).replace(/_/g, ' ')}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>From Date</Label>
                                        <Input
                                            type="date"
                                            value={dateFrom}
                                            onChange={(e) => setDateFrom(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>To Date</Label>
                                        <Input
                                            type="date"
                                            value={dateTo}
                                            onChange={(e) => setDateTo(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Results Summary */}
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm text-muted-foreground">
                            Showing <span className="font-medium">{auditLogs.data.length}</span> of{' '}
                            <span className="font-medium">{auditLogs.total}</span> audit log entries
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Page {auditLogs.current_page} of {auditLogs.last_page}
                        </p>
                    </div>

                    {/* Audit Log Table */}
                    <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50 dark:bg-slate-700/50">
                                    <TableHead className="font-semibold">Timestamp</TableHead>
                                    <TableHead className="font-semibold">User</TableHead>
                                    <TableHead className="font-semibold">Action</TableHead>
                                    <TableHead className="font-semibold">Entity</TableHead>
                                    <TableHead className="font-semibold">Entity ID</TableHead>
                                    <TableHead className="font-semibold text-right">Details</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {auditLogs.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                                            <p className="text-muted-foreground">No audit log entries found</p>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    auditLogs.data.map((log) => (
                                        <TableRow key={log.audit_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-sm">{log.formatted_date}</span>
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {log.formatted_time}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <User className="w-4 h-4 text-primary" />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-sm">{log.user_name}</span>
                                                        {log.user_email && (
                                                            <span className="text-xs text-muted-foreground">{log.user_email}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {getActionBadge(log.action)}
                                            </TableCell>
                                            <TableCell>
                                                {getEntityBadge(log.entity)}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm font-mono">
                                                    {log.entity_id ?? '—'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setSelectedLog(log)}
                                                        >
                                                            <Eye className="w-4 h-4 mr-1" />
                                                            View
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                                        <DialogHeader>
                                                            <DialogTitle className="flex items-center gap-2">
                                                                <History className="w-5 h-5" />
                                                                Audit Log Details
                                                            </DialogTitle>
                                                            <DialogDescription>
                                                                Complete details of this audit entry
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        {selectedLog && (
                                                            <div className="space-y-6">
                                                                {/* Summary */}
                                                                <div className="grid grid-cols-2 gap-4">
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">Timestamp</Label>
                                                                        <p className="font-medium">{selectedLog.timestamp}</p>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">User</Label>
                                                                        <p className="font-medium">{selectedLog.user_name}</p>
                                                                        {selectedLog.user_email && (
                                                                            <p className="text-sm text-muted-foreground">{selectedLog.user_email}</p>
                                                                        )}
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">Action</Label>
                                                                        <div>{getActionBadge(selectedLog.action)}</div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">Entity</Label>
                                                                        <div>{getEntityBadge(selectedLog.entity)} #{selectedLog.entity_id}</div>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">IP Address</Label>
                                                                        <p className="font-mono text-sm">{selectedLog.ip_address ?? '—'}</p>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-muted-foreground">User Agent</Label>
                                                                        <p className="text-sm truncate" title={selectedLog.user_agent ?? ''}>
                                                                            {selectedLog.user_agent ? selectedLog.user_agent.substring(0, 50) + '...' : '—'}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Changes */}
                                                                {(selectedLog.old_values || selectedLog.new_values) && (
                                                                    <div className="space-y-3">
                                                                        <Label className="text-muted-foreground">Changes</Label>
                                                                        <div className="rounded-lg border overflow-hidden">
                                                                            <Table>
                                                                                <TableHeader>
                                                                                    <TableRow className="bg-slate-50 dark:bg-slate-700/50">
                                                                                        <TableHead className="font-semibold">Field</TableHead>
                                                                                        <TableHead className="font-semibold">Old Value</TableHead>
                                                                                        <TableHead className="font-semibold">New Value</TableHead>
                                                                                    </TableRow>
                                                                                </TableHeader>
                                                                                <TableBody>
                                                                                    {formatChanges(selectedLog.old_values, selectedLog.new_values)?.map((change, idx) => (
                                                                                        <TableRow key={idx}>
                                                                                            <TableCell className="font-medium capitalize">{change.field}</TableCell>
                                                                                            <TableCell className="text-red-600 dark:text-red-400">
                                                                                                {typeof change.old === 'object' ? JSON.stringify(change.old) : String(change.old)}
                                                                                            </TableCell>
                                                                                            <TableCell className="text-green-600 dark:text-green-400">
                                                                                                {typeof change.new === 'object' ? JSON.stringify(change.new) : String(change.new)}
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                    ))}
                                                                                </TableBody>
                                                                            </Table>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </DialogContent>
                                                </Dialog>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>

                    {/* Pagination */}
                    {auditLogs.last_page > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-6">
                            {auditLogs.links.map((link, index) => {
                                if (link.label.includes('Previous')) {
                                    return (
                                        <Button
                                            key={index}
                                            variant="outline"
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && (window.location.href = link.url)}
                                        >
                                            <ArrowLeft className="w-4 h-4 mr-1" />
                                            Previous
                                        </Button>
                                    );
                                }
                                if (link.label.includes('Next')) {
                                    return (
                                        <Button
                                            key={index}
                                            variant="outline"
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && (window.location.href = link.url)}
                                        >
                                            Next
                                            <ArrowRight className="w-4 h-4 ml-1" />
                                        </Button>
                                    );
                                }
                                return (
                                    <Button
                                        key={index}
                                        variant={link.active ? 'default' : 'outline'}
                                        size="sm"
                                        disabled={!link.url}
                                        onClick={() => link.url && (window.location.href = link.url)}
                                        className="min-w-[40px]"
                                    >
                                        {link.label.replace('&laquo;', '').replace('&raquo;', '')}
                                    </Button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
