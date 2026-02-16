import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { Search, Plus, Calendar, User, Paperclip, Filter, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { index as announcementsIndex, show, edit } from '@/routes/announcements';

interface Announcement {
    announcement_id: number;
    title: string;
    message: string;
    target_type: string;
    is_active: boolean;
    created_at: string;
    published_at?: string;
    author?: {
        name: string;
    };
    publisher?: {
        first_name: string;
        last_name: string;
    };
    attachments?: Array<{ attachment_id: number; filename: string }>;
    target_department?: {
        department_name: string;
    };
    target_role?: {
        role_name: string;
    };
}

interface Filters {
    search?: string;
    start_date?: string;
    end_date?: string;
    category?: string;
}

interface IndexProps {
    announcements: {
        data: Announcement[];
        last_page: number;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    filters: Filters;
}

export default function Index({ announcements, filters }: IndexProps) {
    const { auth } = usePage<{ auth: { user: { is_hr_admin: boolean; is_system_admin: boolean } } }>().props;
    const canCreate = auth.user.is_hr_admin || auth.user.is_system_admin;
    const [search, setSearch] = useState(filters.search || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [category, setCategory] = useState(filters.category || 'all');

    const applyFilters = (event: React.FormEvent) => {
        event.preventDefault();
        const query: Record<string, string> = {};

        if (search.trim()) query.search = search.trim();
        if (startDate) query.start_date = startDate;
        if (endDate) query.end_date = endDate;
        if (category && category !== 'all') query.category = category;

        window.location.href = announcementsIndex.url({ query });
    };

    const resetFilters = () => {
        setSearch('');
        setStartDate('');
        setEndDate('');
        setCategory('all');
        window.location.href = announcementsIndex.url();
    };

    return (
        <>
            <Head title="Announcements" />

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Announcements</h1>
                    {canCreate && (
                        <Link href={auth.user.is_hr_admin ? "/hr/announcements" : "/announcements/create"}>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                {auth.user.is_hr_admin ? "Manage Announcements" : "Create Announcement"}
                            </Button>
                        </Link>
                    )}
                </div>

                {/* Search and Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <form onSubmit={applyFilters} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div className="relative md:col-span-2">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search by title or content"
                                    className="pl-10"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                />
                            </div>
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                            />
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                            />
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    <SelectItem value="department">Department</SelectItem>
                                    <SelectItem value="role">Role</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex flex-wrap gap-2 md:col-span-5">
                                <Button type="submit" size="sm">
                                    <Filter className="w-4 h-4 mr-2" />
                                    Apply Filters
                                </Button>
                                <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Announcements List */}
                <div className="space-y-4">
                    {(announcements?.data ?? []).length === 0 ? (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center text-gray-500">
                                    No announcements found.
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        (announcements?.data ?? []).map((announcement) => (
                            <Card key={announcement.announcement_id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <Link
                                                href={show.url({ announcement: announcement.announcement_id })}
                                                className="hover:text-blue-600"
                                            >
                                                <CardTitle className="text-xl mb-2">
                                                    {announcement.title}
                                                </CardTitle>
                                            </Link>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(announcement.published_at || announcement.created_at), 'MMM dd, yyyy')}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <User className="w-4 h-4" />
                                                    {announcement.publisher?.first_name} {announcement.publisher?.last_name}
                                                </div>
                                                {announcement.attachments && announcement.attachments.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <Paperclip className="w-4 h-4" />
                                                        {announcement.attachments.length} attachment{announcement.attachments.length !== 1 ? 's' : ''}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <Badge variant={
                                                announcement.target_type === 'all' ? 'default' :
                                                announcement.target_type === 'department' ? 'secondary' : 'outline'
                                            }>
                                                {announcement.target_type === 'all' ? 'Company-wide' :
                                                 announcement.target_type === 'department' ? announcement.target_department?.department_name :
                                                 announcement.target_role?.role_name}
                                            </Badge>
                                            {canCreate && (
                                                <div className="flex gap-2">
                                                    <Link href={edit.url({ announcement: announcement.announcement_id })}>
                                                        <Button variant="outline" size="sm">
                                                            Edit
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant={announcement.is_active ? "destructive" : "default"}
                                                        size="sm"
                                                        onClick={() => {
                                                            // Handle toggle status
                                                        }}
                                                    >
                                                        {announcement.is_active ? 'Unpublish' : 'Publish'}
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-gray-700 line-clamp-3">
                                        {announcement.message}
                                    </div>
                                    <div className="mt-4">
                                        <Link
                                            href={show.url({ announcement: announcement.announcement_id })}
                                            className="text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Read more →
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* Pagination */}
                {announcements.last_page > 1 && (
                    <div className="mt-8 flex justify-center">
                        <div className="flex gap-2">
                            {(announcements.links ?? []).filter(link => link.url).map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url!}
                                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                                        link.active
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-700 hover:bg-gray-50'
                                    } border`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}