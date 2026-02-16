import { Head, useForm } from '@inertiajs/react';
import { FileDown, FilterIcon, Search, Clock, Users, Building2 } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sla } from '@/routes/reporting';
import { exportMethod } from '@/routes/reporting/sla';

interface SLAItem {
    group_name: string;
    approver_id?: number;
    department_id?: number;
    total_approvals: number;
    average_turnaround_hours: number;
    average_turnaround_days: number;
    min_turnaround_hours: number;
    max_turnaround_hours: number;
}

interface Props {
    slaData: SLAItem[];
    groupBy: string;
    filters: {
        start_date?: string;
        end_date?: string;
        group_by?: string;
    };
}

const getSLAStatus = (hours: number) => {
    if (hours <= 24) return { label: 'Excellent', color: 'bg-green-100 text-green-800' };
    if (hours <= 48) return { label: 'Good', color: 'bg-blue-100 text-blue-800' };
    if (hours <= 72) return { label: 'Fair', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Needs Improvement', color: 'bg-red-100 text-red-800' };
};

export default function SLAReports({ slaData, groupBy, filters }: Props) {
    const { data, setData, get, processing } = useForm({
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
        group_by: filters.group_by || groupBy || 'approver',
    });

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        get('/reporting/sla', {
            preserveScroll: true,
            onFinish: () => {},
        });
    };

    const handleExport = () => {
        const query: Record<string, string> = {};
        if (data.start_date) query.start_date = data.start_date;
        if (data.end_date) query.end_date = data.end_date;
        if (data.group_by) query.group_by = data.group_by;
        
        window.location.href = exportMethod.url({ query });
    };

    return (
        <>
            <Head title="SLA Reports" />
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-slate-900">Approval SLA Reports</h1>
                            <p className="text-slate-600 mt-2">Track and analyze approval turnaround times</p>
                        </div>
                        <div className="flex gap-3">
                            <Button 
                                onClick={handleExport}
                                disabled={slaData.length === 0}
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

                                {/* Group By */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Group By
                                    </label>
                                    <Select 
                                        value={data.group_by} 
                                        onValueChange={(value) => setData('group_by', value)}
                                    >
                                        <SelectTrigger className="w-full border-slate-300">
                                            <SelectValue placeholder="Select grouping" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="approver">Approver</SelectItem>
                                            <SelectItem value="department">Department</SelectItem>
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

                    {/* Data Cards */}
                    {slaData.length === 0 ? (
                        <Card className="border-0 shadow-lg">
                            <CardContent className="pt-12 text-center pb-12">
                                <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-500 text-lg">No SLA data available</p>
                                <p className="text-slate-400 text-sm">No approved requests found for the selected filters</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {slaData.map((item, index) => {
                                    const status = getSLAStatus(item.average_turnaround_hours);
                                    return (
                                        <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition overflow-hidden">
                                            <CardContent className="pt-6">
                                                <div className="space-y-4">
                                                    {/* Group Name */}
                                                    <div className="flex items-start gap-3">
                                                        {groupBy === 'department' ? (
                                                            <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                                        ) : (
                                                            <Users className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                                                        )}
                                                        <div>
                                                            <h3 className="font-semibold text-slate-900 text-lg">{item.group_name}</h3>
                                                            <p className="text-sm text-slate-500">
                                                                {groupBy === 'department' ? 'Department' : 'Approver'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Status Badge */}
                                                    <div>
                                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                                                            {status.label}
                                                        </span>
                                                    </div>

                                                    <hr className="my-3" />

                                                    {/* Metrics */}
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-slate-600">Total Approvals</span>
                                                            <span className="font-semibold text-slate-900">{item.total_approvals}</span>
                                                        </div>

                                                        <div className="flex justify-between items-center">
                                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                                <Clock className="w-4 h-4" />
                                                                Avg Turnaround
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="font-semibold text-slate-900">
                                                                    {item.average_turnaround_days.toFixed(1)} days
                                                                </div>
                                                                <div className="text-xs text-slate-500">
                                                                    ({item.average_turnaround_hours.toFixed(0)}h)
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex justify-between items-center pt-2 border-t">
                                                            <span className="text-xs text-slate-600">Min</span>
                                                            <span className="text-xs font-medium text-slate-900">
                                                                {item.min_turnaround_hours}h
                                                            </span>
                                                        </div>

                                                        <div className="flex justify-between items-center">
                                                            <span className="text-xs text-slate-600">Max</span>
                                                            <span className="text-xs font-medium text-slate-900">
                                                                {item.max_turnaround_hours}h
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Progress Bar */}
                                                    <div className="mt-4">
                                                        <div className="text-xs text-slate-600 mb-2">Performance Range</div>
                                                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                                            <div 
                                                                className={`h-full transition-all ${
                                                                    item.average_turnaround_hours <= 24 ? 'bg-green-500' :
                                                                    item.average_turnaround_hours <= 48 ? 'bg-blue-500' :
                                                                    item.average_turnaround_hours <= 72 ? 'bg-yellow-500' :
                                                                    'bg-red-500'
                                                                }`}
                                                                style={{
                                                                    width: `${Math.min((item.average_turnaround_hours / 96) * 100, 100)}%`
                                                                }}
                                                            />
                                                        </div>
                                                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                                                            <span>0h</span>
                                                            <span>96h (4 days)</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>

                            {/* Summary Stats */}
                            {slaData.length > 0 && (
                                <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50 mt-6">
                                    <CardHeader className="border-b">
                                        <CardTitle>Summary Statistics</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-sm text-slate-600 mb-1">Total Groups</p>
                                                <p className="text-2xl font-bold text-slate-900">{slaData.length}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-600 mb-1">Total Approvals</p>
                                                <p className="text-2xl font-bold text-slate-900">
                                                    {slaData.reduce((sum, item) => sum + item.total_approvals, 0)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-600 mb-1">Overall Avg Time</p>
                                                <p className="text-2xl font-bold text-slate-900">
                                                    {(slaData.reduce((sum, item) => sum + item.average_turnaround_hours, 0) / slaData.length).toFixed(1)}h
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-600 mb-1">Best Performance</p>
                                                <p className="text-2xl font-bold text-green-600">
                                                    {Math.min(...slaData.map(item => item.average_turnaround_hours)).toFixed(0)}h
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
