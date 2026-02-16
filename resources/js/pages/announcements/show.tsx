import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, User, Download, FileText, Image, Info } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { index as announcementsIndex, edit } from '@/routes/announcements';
import { download } from '@/routes/announcements/attachments';

interface Announcement {
    announcement_id: number;
    title: string;
    message: string;
    target_type: string;
    is_active: boolean;
    created_at: string;
    published_at?: string;
    publisher?: {
        first_name: string;
        last_name: string;
    };
    attachments?: Array<{
        attachment_id: number;
        filename: string;
        original_filename: string;
        file_path: string;
        is_image: boolean;
        file_name: string;
        file_size_human: string;
        file_type: string;
    }>;
    target_department?: {
        department_name: string;
    };
    target_role?: {
        role_name: string;
    };
}

interface ShowProps {
    announcement: Announcement;
}

export default function Show({ announcement }: ShowProps) {
    const { auth } = usePage<{ auth: { user: { is_hr_admin: boolean; is_system_admin: boolean } } }>().props;
    const canEdit = auth.user.is_hr_admin || auth.user.is_system_admin;

    return (
        <>
            <Head title={announcement.title} />

            <div className="container mx-auto px-4 py-8">
                <div className="mb-6">
                    <Link href={announcementsIndex.url()}>
                        <Button variant="ghost" className="mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Announcements
                        </Button>
                    </Link>

                    {canEdit && (
                        <div className="flex gap-2 mb-4">
                            <Link href={edit.url({ announcement: announcement.announcement_id })}>
                                <Button variant="outline">
                                    Edit Announcement
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl mb-2">
                                    {announcement.title}
                                </CardTitle>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        {format(new Date(announcement.published_at || announcement.created_at), 'MMMM dd, yyyy')}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <User className="w-4 h-4" />
                                        {announcement.publisher?.first_name || 'System'} {announcement.publisher?.last_name || ''}
                                    </div>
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
                                {canEdit && (
                                    <Badge variant={announcement.is_active ? 'default' : 'secondary'}>
                                        {announcement.is_active ? 'Published' : 'Unpublished'}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="prose max-w-none mb-6">
                            <div className="whitespace-pre-wrap">
                                {announcement.message}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Info className="w-4 h-4" />
                            Attachments are available only to authenticated users.
                        </div>

                        {/* Attachments */}
                        {announcement.attachments && announcement.attachments.length > 0 && (
                            <div className="border-t pt-6">
                                <h3 className="text-lg font-semibold mb-4">Attachments</h3>
                                <div className="space-y-2">
                                    {announcement.attachments.map((attachment) => (
                                        <div key={attachment.attachment_id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {attachment.is_image ? (
                                                    <Image className="w-5 h-5 text-blue-600" />
                                                ) : (
                                                    <FileText className="w-5 h-5 text-red-600" />
                                                )}
                                                <div>
                                                    <div className="font-medium">{attachment.file_name}</div>
                                                    <div className="text-sm text-gray-600">
                                                        {attachment.file_size_human} • {attachment.file_type}
                                                    </div>
                                                </div>
                                            </div>
                                            <Link
                                                href={download.url({ announcement: announcement.announcement_id, attachment: attachment.attachment_id })}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <Button variant="outline" size="sm">
                                                    <Download className="w-4 h-4 mr-2" />
                                                    Download
                                                </Button>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}