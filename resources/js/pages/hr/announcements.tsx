import { Head, Link, router, useForm } from '@inertiajs/react';
import { 
    Search, 
    Plus, 
    Filter, 
    Edit,
    Trash2, 
    Eye, 
    ArrowLeft,
    Megaphone,
    Send,
    Archive,
    MoreHorizontal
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
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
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

interface Announcement {
    announcement_id: number;
    title: string;
    message: string;
    target_type: string;
    is_active: boolean;
    published_at: string | null;
    created_at: string | null;
    author: {
        name: string;
    };
    attachments_count: number;
}

interface AnnouncementsPageProps {
    announcements: {
        data: Announcement[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    stats: {
        total: number;
        active: number;
        inactive: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'HR Dashboard', href: '/hr' },
    { title: 'Announcements', href: '/hr/announcements' },
];

export default function AnnouncementsPage({ announcements, stats, filters }: AnnouncementsPageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    const createForm = useForm({
        title: '',
        message: '',
        target_type: 'all' as string,
        is_active: true,
    });

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter !== 'all') params.set('status', statusFilter);
        
        router.get('/hr/announcements' + (params.toString() ? '?' + params.toString() : ''));
    };

    const handleClearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        router.get('/hr/announcements');
    };

    const handleCreateAnnouncement = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/hr/announcements', {
            onSuccess: () => {
                setCreateDialogOpen(false);
                createForm.reset();
            },
        });
    };

    const handleDelete = (announcement: Announcement) => {
        if (confirm(`Are you sure you want to delete "${announcement.title}"?`)) {
            router.delete(`/hr/announcements/${announcement.announcement_id}`);
        }
    };

    const handleToggleActive = (announcement: Announcement) => {
        router.patch(`/hr/announcements/${announcement.announcement_id}/toggle-active`);
    };

    const getStatusBadge = (announcement: Announcement) => {
        if (!announcement.is_active) {
            return <Badge variant="secondary">Inactive</Badge>;
        }
        return <Badge className="bg-green-500">Active</Badge>;
    };

    const getTargetBadge = (targetType: string) => {
        switch (targetType) {
            case 'all':
                return <Badge variant="outline">All</Badge>;
            case 'department':
                return <Badge className="bg-blue-500">Department</Badge>;
            case 'role':
                return <Badge className="bg-purple-500">Role</Badge>;
            default:
                return <Badge variant="outline">{targetType}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Announcements - HR" />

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
                            <h1 className="text-3xl font-bold">Announcements</h1>
                            <p className="text-muted-foreground">
                                Create and manage company-wide announcements
                            </p>
                        </div>
                    </div>
                    <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                New Announcement
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <form onSubmit={handleCreateAnnouncement}>
                                <DialogHeader>
                                    <DialogTitle>Create Announcement</DialogTitle>
                                    <DialogDescription>
                                        Create a new announcement for all employees
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div>
                                        <Label htmlFor="title">Title</Label>
                                        <Input
                                            id="title"
                                            value={createForm.data.title}
                                            onChange={(e) => createForm.setData('title', e.target.value)}
                                            placeholder="Announcement title..."
                                            required
                                        />
                                        {createForm.errors.title && (
                                            <p className="text-sm text-red-500 mt-1">{createForm.errors.title}</p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="message">Message</Label>
                                        <Textarea
                                            id="message"
                                            value={createForm.data.message}
                                            onChange={(e) => createForm.setData('message', e.target.value)}
                                            placeholder="Announcement message..."
                                            rows={6}
                                            required
                                        />
                                        {createForm.errors.message && (
                                            <p className="text-sm text-red-500 mt-1">{createForm.errors.message}</p>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="target_type">Target</Label>
                                            <Select 
                                                value={createForm.data.target_type} 
                                                onValueChange={(val) => createForm.setData('target_type', val)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Employees</SelectItem>
                                                    <SelectItem value="department">Department</SelectItem>
                                                    <SelectItem value="role">Role</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex items-center gap-3 mt-6">
                                            <Switch
                                                id="is_active"
                                                checked={createForm.data.is_active}
                                                onCheckedChange={(checked) => createForm.setData('is_active', checked)}
                                            />
                                            <Label htmlFor="is_active">Publish immediately</Label>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={createForm.processing}>
                                        <Send className="h-4 w-4 mr-2" />
                                        {createForm.data.is_active ? 'Publish' : 'Save as Inactive'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total</CardTitle>
                            <Megaphone className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active</CardTitle>
                            <Send className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Inactive</CardTitle>
                            <Archive className="h-4 w-4 text-gray-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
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
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="md:col-span-2">
                                <Input
                                    placeholder="Search announcements..."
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
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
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

                {/* Announcements Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Megaphone className="h-5 w-5" />
                            All Announcements ({announcements.total})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Target</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Author</TableHead>
                                    <TableHead>Published</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {announcements.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No announcements found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    announcements.data.map((announcement) => (
                                        <TableRow key={announcement.announcement_id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{announcement.title}</div>
                                                    <div className="text-sm text-muted-foreground line-clamp-1">
                                                        {announcement.message?.substring(0, 50)}...
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>{getTargetBadge(announcement.target_type)}</TableCell>
                                            <TableCell>{getStatusBadge(announcement)}</TableCell>
                                            <TableCell>{announcement.author?.name || 'Unknown'}</TableCell>
                                            <TableCell>
                                                {announcement.published_at 
                                                    ? new Date(announcement.published_at).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/announcements/${announcement.announcement_id}`}>
                                                                <Eye className="h-4 w-4 mr-2" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/announcements/${announcement.announcement_id}/edit`}>
                                                                <Edit className="h-4 w-4 mr-2" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleToggleActive(announcement)}>
                                                            {announcement.is_active ? (
                                                                <>
                                                                    <Archive className="h-4 w-4 mr-2" />
                                                                    Unpublish
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Send className="h-4 w-4 mr-2" />
                                                                    Publish
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem 
                                                            className="text-destructive"
                                                            onClick={() => handleDelete(announcement)}
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {announcements.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {announcements.current_page} of {announcements.last_page}
                        </p>
                        <div className="flex gap-2">
                            {announcements.links.map((link, index) => (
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
        </AppLayout>
    );
}
