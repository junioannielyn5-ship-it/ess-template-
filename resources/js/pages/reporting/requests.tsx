import { Head, Link, useForm } from '@inertiajs/react';
import { FileDown, FilterIcon, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requests } from '@/routes/reporting';
import { exportMethod } from '@/routes/reporting/requests';

interface RequestReport {
    request_id: number;
    request_code: string;
    submitted_by: string;
    employee_id: number;
    request_type: string;
    request_type_id: number;
    subject: string;
    description: string;
    status: string;
    submitted_at: string;
    completed_at: string | null;
    turnaround_days: number | null;
}

interface RequestType {
    request_type_id: number;
    type_name: string;
}

interface Props {
    reports: {
        data: RequestReport[];
        current_page: number;
        last_page: number;
        total: number;
    };
    requestTypes: RequestType[];
    statuses: string[];
    filters: {
        start_date?: string;
        end_date?: string;
        request_type_id?: number;
        status?: string;
    };
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-gray-100 text-gray-800',
};

export default function RequestReports({ reports, requestTypes, statuses, filters }: Props) {
    const { data, setData, get, processing } = useForm({
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
        request_type_id: filters.request_type_id?.toString() || '0',
        status: filters.status || 'all',
    });

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        get(requests.url(), {
            preserveScroll: true,
            onFinish: () => {},
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (data.start_date) params.append('start_date', data.start_date);
        if (data.end_date) params.append('end_date', data.end_date);
        if (data.request_type_id && data.request_type_id !== '0') params.append('request_type_id', data.request_type_id);
        if (data.status && data.status !== 'all') params.append('status', data.status);
        
        window.location.href = exportMethod.url() + '?' + params.toString();
    };

    return (
        <>
            <Head title="Request Reports" />
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-slate-900">Request Reports</h1>
                            <p className="text-slate-600 mt-2">Generate and export request reports with filters</p>
                        </div>
                        <div className="flex gap-3">
                            <Button 
                                onClick={handleExport}
                                disabled={reports.data.length === 0}
                                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
                            >
                                <FileDown className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </div>

                    {/* Filters Card */}
                    <Card className="border-0 shadow-lg bg-white">
                        <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
                            <CardTitle className="flex items-center gap-2">
                                <FilterIcon className="w-5 h-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* Start Date */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Start Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) => setData('start_date', e.target.value)}
                                        className="w-full border-slate-300 focus:border-blue-500"
                                    />
                                </div>

                                {/* End Date */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        End Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) => setData('end_date', e.target.value)}
                                        className="w-full border-slate-300 focus:border-blue-500"
                                    />
                                </div>

                                {/* Request Type */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Request Type
                                    </label>
                                    <Select 
                                        value={data.request_type_id} 
                                        onValueChange={(value) => setData('request_type_id', value)}
                                    >
                                        <SelectTrigger className="w-full border-slate-300">
                                            <SelectValue placeholder="All Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0">All Types</SelectItem>
                                            {(requestTypes ?? []).map((type) => (
                                                <SelectItem key={type.request_type_id} value={type.request_type_id.toString()}>
                                                    {type.type_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Status
                                    </label>
                                    <Select 
                                        value={data.status} 
                                        onValueChange={(value) => setData('status', value)}
                                    >
                                        <SelectTrigger className="w-full border-slate-300">
                                            <SelectValue placeholder="All Statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Statuses</SelectItem>
                                            {(statuses ?? []).map((status) => (
                                                <SelectItem key={status} value={status}>
                                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Search Button */}
                                <div className="flex items-end">
                                    <Button 
                                        type="submit" 
                                        disabled={processing}
                                        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                                    >
                                        <Search className="w-4 h-4 mr-2" />
                                        {processing ? 'Filtering...' : 'Filter'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Data Table Card */}
                    <Card className="border-0 shadow-lg overflow-hidden">
                        <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
                            <CardTitle>
                                Reports ({reports.total} total)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            {reports.data.length === 0 ? (
                                <div className="text-center py-12">
                                    <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                    <p className="text-slate-500 text-lg">No reports found</p>
                                    <p className="text-slate-400 text-sm">Try adjusting your filters</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b bg-slate-50">
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Request Code</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Submitted By</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Type</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Subject</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Status</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Submitted</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Completed</th>
                                                <th className="px-6 py-3 text-left font-semibold text-slate-700">Days</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(reports?.data ?? []).map((report) => (
                                                <tr key={report.request_id} className="border-b hover:bg-slate-50 transition">
                                                    <td className="px-6 py-4 font-medium text-blue-600">{report.request_code}</td>
                                                    <td className="px-6 py-4 text-slate-700">{report.submitted_by}</td>
                                                    <td className="px-6 py-4 text-slate-700">{report.request_type}</td>
                                                    <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{report.subject}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[report.status]}`}>
                                                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 text-xs">{report.submitted_at}</td>
                                                    <td className="px-6 py-4 text-slate-600 text-xs">{report.completed_at || '-'}</td>
                                                    <td className="px-6 py-4 font-medium text-slate-700">{report.turnaround_days ?? '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Pagination */}
                    {reports.last_page > 1 && (
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-600">
                                Page {reports.current_page} of {reports.last_page}
                            </p>
                            <div className="flex gap-2">
                                {reports.current_page > 1 && (
                                    <Link href={requests.url({ query: { 
                                        page: reports.current_page - 1,
                                        start_date: data.start_date,
                                        end_date: data.end_date,
                                        request_type_id: data.request_type_id,
                                        status: data.status
                                    } })}>
                                        <Button variant="outline" className="gap-1">
                                            <ChevronLeft className="w-4 h-4" />
                                            Previous
                                        </Button>
                                    </Link>
                                )}
                                {reports.current_page < reports.last_page && (
                                    <Link href={requests.url({ query: { 
                                        page: reports.current_page + 1,
                                        start_date: data.start_date,
                                        end_date: data.end_date,
                                        request_type_id: data.request_type_id,
                                        status: data.status
                                    } })}>
                                        <Button variant="outline" className="gap-1">
                                            Next
                                            <ChevronRight className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
