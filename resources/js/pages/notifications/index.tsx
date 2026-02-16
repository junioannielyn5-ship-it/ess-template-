import { Head, Link, router } from '@inertiajs/react';
import { format } from 'date-fns';
import { Bell, Check, Settings, Trash2, X, Archive } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { markAsRead, destroy, destroyAll, markAllAsRead, preferences } from '@/routes/notifications';

interface NotificationItem {
    notification_id: number;
    type: string;
    title: string;
    message: string;
    icon?: string;
    action_url?: string;
    related_type?: string;
    related_id?: number;
    is_read: boolean;
    created_at: string;
}

interface IndexProps {
    notifications: {
        data: NotificationItem[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    unread_count: number;
}

const typeLabels: { [key: string]: string } = {
    'request_submitted': 'Request Submitted',
    'request_approved': 'Request Approved',
    'request_rejected': 'Request Rejected',
    'announcement_published': 'Announcement Published',
    'request_pending_approval': 'Request Pending',
    'overdue_approval': 'Overdue Approval',
};

const typeColors: { [key: string]: string } = {
    'request_submitted': 'bg-blue-100 text-blue-800',
    'request_approved': 'bg-green-100 text-green-800',
    'request_rejected': 'bg-red-100 text-red-800',
    'announcement_published': 'bg-purple-100 text-purple-800',
    'request_pending_approval': 'bg-yellow-100 text-yellow-800',
    'overdue_approval': 'bg-orange-100 text-orange-800',
};

export default function Index({ notifications, unread_count }: IndexProps) {
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [filterReadStatus, setFilterReadStatus] = useState('all');

    const handleMarkAsRead = (notificationId: number) => {
        router.post(markAsRead.url(notificationId), {}, {
            onSuccess: () => {
                window.location.reload();
            },
        });
    };

    const handleDelete = (notificationId: number) => {
        if (confirm('Delete this notification?')) {
            router.delete(destroy.url(notificationId), {
                onSuccess: () => {
                    window.location.reload();
                },
            });
        }
    };

    const handleDeleteAll = () => {
        if (confirm('Delete all notifications? This action cannot be undone.')) {
            router.delete(destroyAll.url(), {
                onSuccess: () => {
                    window.location.reload();
                },
            });
        }
    };

    const handleMarkAllAsRead = () => {
        router.post(markAllAsRead.url(), {}, {
            onSuccess: () => {
                window.location.reload();
            },
        });
    };

    // Filter notifications
    const filtered = (notifications?.data ?? []).filter(n => {
        const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
                             n.message.toLowerCase().includes(search.toLowerCase());
        const matchesType = filterType === 'all' || n.type === filterType;
        const matchesReadStatus = filterReadStatus === 'all' ||
                                 (filterReadStatus === 'unread' && !n.is_read) ||
                                 (filterReadStatus === 'read' && n.is_read);
        return matchesSearch && matchesType && matchesReadStatus;
    });

    return (
        <>
            <Head title="Notifications" />

            <div className="max-w-4xl mx-auto space-y-6 py-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Notifications</h1>
                        <p className="text-muted-foreground mt-2">
                            {unread_count} unread message{unread_count !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={preferences.url()}>
                            <Settings className="mr-2 h-4 w-4" />
                            Preferences
                        </Link>
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <Bell className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                                <div className="text-3xl font-bold">{notifications.total}</div>
                                <p className="text-sm text-muted-foreground">Total Notifications</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <Check className="h-8 w-8 mx-auto text-green-500 mb-2" />
                                <div className="text-3xl font-bold">{(notifications?.data ?? []).filter(n => n.is_read).length}</div>
                                <p className="text-sm text-muted-foreground">Read</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <X className="h-8 w-8 mx-auto text-red-500 mb-2" />
                                <div className="text-3xl font-bold">{unread_count}</div>
                                <p className="text-sm text-muted-foreground">Unread</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filter Notifications</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Search</label>
                                <Input
                                    placeholder="Search notifications..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Type</label>
                                <Select value={filterType} onValueChange={setFilterType}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="request_submitted">Request Submitted</SelectItem>
                                        <SelectItem value="request_approved">Request Approved</SelectItem>
                                        <SelectItem value="request_rejected">Request Rejected</SelectItem>
                                        <SelectItem value="announcement_published">Announcement Published</SelectItem>
                                        <SelectItem value="request_pending_approval">Request Pending</SelectItem>
                                        <SelectItem value="overdue_approval">Overdue Approval</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Status</label>
                                <Select value={filterReadStatus} onValueChange={setFilterReadStatus}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="unread">Unread</SelectItem>
                                        <SelectItem value="read">Read</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end space-x-2">
                                {unread_count > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleMarkAllAsRead}
                                    >
                                        Mark All as Read
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications List */}
                {filtered.length > 0 ? (
                    <div className="space-y-3">
                        {filtered.map((notification) => (
                            <Card
                                key={notification.notification_id}
                                className={`hover:shadow-md transition-shadow ${
                                    !notification.is_read ? 'border-l-4 border-l-blue-500' : ''
                                }`}
                            >
                                <CardContent className="pt-6">
                                    <div className="flex items-start space-x-4">
                                        {/* Icon */}
                                        <div className="flex-shrink-0 mt-1">
                                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-lg">
                                                {notification.icon === 'send' && '📤'}
                                                {notification.icon === 'check-circle' && '✓'}
                                                {notification.icon === 'x-circle' && '✗'}
                                                {notification.icon === 'bell' && '🔔'}
                                                {notification.icon === 'clock' && '⏳'}
                                                {notification.icon === 'alert-circle' && '⚠️'}
                                                {!notification.icon && '📩'}
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <h3 className="font-semibold text-lg text-gray-900">
                                                    {notification.title}
                                                </h3>
                                                <Badge className={typeColors[notification.type]}>
                                                    {typeLabels[notification.type] || notification.type}
                                                </Badge>
                                                {!notification.is_read && (
                                                    <Badge variant="destructive">Unread</Badge>
                                                )}
                                            </div>
                                            <p className="text-gray-600 text-sm mb-3">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {format(new Date(notification.created_at), 'EEEE, MMMM d, yyyy HH:mm')}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                                            {notification.action_url && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <a href={notification.action_url}>
                                                        View
                                                    </a>
                                                </Button>
                                            )}
                                            {!notification.is_read && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleMarkAsRead(notification.notification_id)}
                                                    title="Mark as read"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                            )}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(notification.notification_id)}
                                                title="Delete"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="pt-6 text-center py-12">
                            <Archive className="h-16 w-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold">No notifications found</h3>
                            <p className="text-muted-foreground mt-2">
                                {search || filterType !== 'all' || filterReadStatus !== 'all'
                                    ? 'Try adjusting your filters'
                                    : 'You\'re all caught up! No notifications to display.'}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Delete All Button */}
                {notifications.total > 0 && (
                    <div className="text-center">
                        <Button
                            variant="destructive"
                            onClick={handleDeleteAll}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete All Notifications
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
