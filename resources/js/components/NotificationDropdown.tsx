import { Link, router } from '@inertiajs/react';
import { format } from 'date-fns';
import { Bell, Check, Eye, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { getRecent, markAsRead as markAsReadRoute, destroy as destroyRoute, markAllAsRead as markAllAsReadRoute, index as notificationsIndex } from '@/routes/notifications';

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

export default function NotificationDropdown() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Refresh every 30 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await fetch(getRecent.url({ query: { limit: 10 } }));
            const data = await response.json();
            setNotifications(data.notifications);
            setUnreadCount(data.unread_count);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = (notificationId: number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        router.post(markAsReadRoute.url(notificationId), {}, {
            onSuccess: () => {
                fetchNotifications();
            },
        });
    };

    const handleDelete = (notificationId: number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        router.delete(destroyRoute.url(notificationId), {
            onSuccess: () => {
                fetchNotifications();
            },
        });
    };

    const handleMarkAllAsRead = () => {
        router.post(markAllAsReadRoute.url(), {}, {
            onSuccess: () => {
                fetchNotifications();
            },
        });
    };

    const getNotificationIcon = (type: string) => {
        const iconMap: { [key: string]: string } = {
            'request_submitted': '📤',
            'request_approved': '✓',
            'request_rejected': '✗',
            'announcement_published': '📢',
            'request_pending_approval': '⏳',
            'overdue_approval': '⚠️',
        };
        return iconMap[type] || '🔔';
    };

    return (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl z-50 border border-gray-200">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <Bell className="h-5 w-5" />
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                            {unreadCount}
                        </span>
                    )}
                </h3>
                {unreadCount > 0 && (
                    <button
                        onClick={handleMarkAllAsRead}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">
                        <div className="animate-spin h-8 w-8 border-4 border-gray-300 border-t-blue-600 rounded-full mx-auto mb-3"></div>
                        Loading notifications...
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <Bell className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <p>No notifications yet</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {notifications.map((notification) => (
                            <div
                                key={notification.notification_id}
                                className={`p-3 hover:bg-gray-50 transition-colors ${
                                    !notification.is_read ? 'bg-blue-50' : ''
                                }`}
                            >
                                <div className="flex items-start space-x-3">
                                    <span className="text-xl mt-1">{getNotificationIcon(notification.type)}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm text-gray-900 truncate">
                                            {notification.title}
                                        </p>
                                        <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">
                                            {notification.message}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {format(new Date(notification.created_at), 'MMM d, HH:mm')}
                                        </p>
                                    </div>
                                    <div className="flex items-center space-x-1 ml-2">
                                        {notification.action_url && (
                                            <a
                                                href={notification.action_url}
                                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                                title="View"
                                            >
                                                <Eye className="h-4 w-4 text-gray-500" />
                                            </a>
                                        )}
                                        {!notification.is_read && (
                                            <button
                                                onClick={(e) => handleMarkAsRead(notification.notification_id, e)}
                                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                                title="Mark as read"
                                            >
                                                <Check className="h-4 w-4 text-gray-500" />
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => handleDelete(notification.notification_id, e)}
                                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-4 w-4 text-gray-500" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                <Button
                    asChild
                    variant="ghost"
                    className="w-full justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                    <Link href={notificationsIndex.url()}>
                        View All Notifications
                    </Link>
                </Button>
            </div>
        </div>
    );
}
