import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { getPreferences, updatePreferences } from '@/routes/notifications';

interface NotificationPreference {
    preference_id: number;
    user_id: number;
    in_app_enabled: boolean;
    email_enabled: boolean;
    request_submitted: boolean;
    request_approved: boolean;
    request_rejected: boolean;
    announcement_published: boolean;
    overdue_approval: boolean;
    email_request_submitted: boolean;
    email_request_approved: boolean;
    email_request_rejected: boolean;
    email_announcement_published: boolean;
    email_overdue_approval: boolean;
}

export default function Preferences() {
    const [loading, setLoading] = useState(true);
    const { data, setData, post, processing } = useForm<NotificationPreference | null>(null);

    const fetchPreferences = useCallback(async () => {
        try {
            const response = await fetch(getPreferences.url());
            const prefs = await response.json();
            setData(prefs);
        } catch (error) {
            console.error('Failed to fetch preferences:', error);
        } finally {
            setLoading(false);
        }
    }, [setData]);

    useEffect(() => {
        fetchPreferences();
    }, [fetchPreferences]);

    const handleToggle = (field: keyof NotificationPreference) => {
        if (data) {
            setData({
                ...data,
                [field]: !(data[field] as boolean),
            });
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(updatePreferences.url(), {
            onSuccess: () => {
                alert('Notification preferences updated successfully!');
            },
        });
    };

    if (loading || !data) {
        return (
            <>
                <Head title="Notification Preferences" />
                <div className="text-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-gray-300 border-t-blue-600 rounded-full mx-auto mb-3"></div>
                    <p>Loading preferences...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Notification Preferences" />

            <div className="max-w-4xl mx-auto space-y-6 py-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold">Notification Preferences</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage how and when you receive notifications from the Employee Portal.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Global Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Global Notification Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                                <Checkbox
                                    id="in_app_enabled"
                                    checked={data.in_app_enabled}
                                    onCheckedChange={() => handleToggle('in_app_enabled')}
                                />
                                <Label htmlFor="in_app_enabled" className="cursor-pointer">
                                    <span className="font-medium">Enable In-App Notifications</span>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Receive notifications within the Employee Portal
                                    </p>
                                </Label>
                            </div>

                            <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                                <Checkbox
                                    id="email_enabled"
                                    checked={data.email_enabled}
                                    onCheckedChange={() => handleToggle('email_enabled')}
                                />
                                <Label htmlFor="email_enabled" className="cursor-pointer">
                                    <span className="font-medium">Enable Email Notifications</span>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Receive email notifications for important events
                                    </p>
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* In-App Notification Types */}
                    {data.in_app_enabled && (
                        <Card>
                            <CardHeader>
                                <CardTitle>In-App Notification Types</CardTitle>
                                <p className="text-sm text-gray-600 mt-2">
                                    Choose which events trigger in-app notifications
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="request_submitted"
                                        checked={data.request_submitted}
                                        onCheckedChange={() => handleToggle('request_submitted')}
                                    />
                                    <Label htmlFor="request_submitted" className="cursor-pointer">
                                        Request Submitted
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="request_approved"
                                        checked={data.request_approved}
                                        onCheckedChange={() => handleToggle('request_approved')}
                                    />
                                    <Label htmlFor="request_approved" className="cursor-pointer">
                                        Request Approved
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="request_rejected"
                                        checked={data.request_rejected}
                                        onCheckedChange={() => handleToggle('request_rejected')}
                                    />
                                    <Label htmlFor="request_rejected" className="cursor-pointer">
                                        Request Rejected
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="announcement_published"
                                        checked={data.announcement_published}
                                        onCheckedChange={() => handleToggle('announcement_published')}
                                    />
                                    <Label htmlFor="announcement_published" className="cursor-pointer">
                                        Announcement Published
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="overdue_approval"
                                        checked={data.overdue_approval}
                                        onCheckedChange={() => handleToggle('overdue_approval')}
                                    />
                                    <Label htmlFor="overdue_approval" className="cursor-pointer">
                                        Overdue Approval Reminders
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Email Notification Types */}
                    {data.email_enabled && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Email Notification Types</CardTitle>
                                <p className="text-sm text-gray-600 mt-2">
                                    Choose which events trigger email notifications
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="email_request_submitted"
                                        checked={data.email_request_submitted}
                                        onCheckedChange={() => handleToggle('email_request_submitted')}
                                    />
                                    <Label htmlFor="email_request_submitted" className="cursor-pointer">
                                        Email on Request Submission
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="email_request_approved"
                                        checked={data.email_request_approved}
                                        onCheckedChange={() => handleToggle('email_request_approved')}
                                    />
                                    <Label htmlFor="email_request_approved" className="cursor-pointer">
                                        Email on Request Approval
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="email_request_rejected"
                                        checked={data.email_request_rejected}
                                        onCheckedChange={() => handleToggle('email_request_rejected')}
                                    />
                                    <Label htmlFor="email_request_rejected" className="cursor-pointer">
                                        Email on Request Rejection
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="email_announcement_published"
                                        checked={data.email_announcement_published}
                                        onCheckedChange={() => handleToggle('email_announcement_published')}
                                    />
                                    <Label htmlFor="email_announcement_published" className="cursor-pointer">
                                        Email on Announcement Publication
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="email_overdue_approval"
                                        checked={data.email_overdue_approval}
                                        onCheckedChange={() => handleToggle('email_overdue_approval')}
                                    />
                                    <Label htmlFor="email_overdue_approval" className="cursor-pointer">
                                        Email on Overdue Approval Reminders
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Quick Preset Options */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => {
                                    setData({
                                        ...data,
                                        in_app_enabled: true,
                                        email_enabled: true,
                                        request_submitted: true,
                                        request_approved: true,
                                        request_rejected: true,
                                        announcement_published: true,
                                        overdue_approval: true,
                                        email_request_submitted: true,
                                        email_request_approved: true,
                                        email_request_rejected: true,
                                        email_announcement_published: true,
                                        email_overdue_approval: true,
                                    });
                                }}
                            >
                                ✓ Enable All Notifications
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => {
                                    setData({
                                        ...data,
                                        in_app_enabled: false,
                                        email_enabled: false,
                                        request_submitted: false,
                                        request_approved: false,
                                        request_rejected: false,
                                        announcement_published: false,
                                        overdue_approval: false,
                                        email_request_submitted: false,
                                        email_request_approved: false,
                                        email_request_rejected: false,
                                        email_announcement_published: false,
                                        email_overdue_approval: false,
                                    });
                                }}
                            >
                                ✗ Disable All Notifications
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => {
                                    setData({
                                        ...data,
                                        in_app_enabled: true,
                                        email_enabled: false,
                                    });
                                }}
                            >
                                📱 In-App Only (No Emails)
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            Save Preferences
                        </Button>
                    </div>
                </form>

                {/* Help Text */}
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                        <p className="text-sm text-blue-900">
                            <strong>💡 Tip:</strong> You can customize these settings at any time. Disabling notifications won't delete your notification history.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
