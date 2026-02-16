import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload, X, FileText, Image } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { update, show } from '@/routes/announcements';

interface Department {
    department_id: number;
    department_name: string;
    description?: string;
}

interface Role {
    role_id: number;
    role_name: string;
    description?: string;
}

interface Attachment {
    attachment_id: number;
    filename: string;
    file_name: string;
    file_path: string;
    is_image: boolean;
    file_size_human: string;
}

interface Announcement {
    announcement_id: number;
    title: string;
    message: string;
    target_type: string;
    target_department_id?: number;
    target_role_id?: number;
    is_active: boolean;
    attachments?: Attachment[];
}

interface EditProps {
    announcement: Announcement;
    departments: Department[];
    roles: Role[];
}

interface AnnouncementFormData {
    title: string;
    message: string;
    target_type: string;
    target_department_id: string;
    target_role_id: string;
    is_active: boolean;
    attachments: File[];
    remove_attachments: number[];
}

export default function Edit({ announcement, departments, roles }: EditProps) {
    const { data, setData, put, processing, errors } = useForm<AnnouncementFormData>({
        title: announcement.title,
        message: announcement.message,
        target_type: announcement.target_type,
        target_department_id: announcement.target_department_id?.toString() || '',
        target_role_id: announcement.target_role_id?.toString() || '',
        is_active: announcement.is_active,
        attachments: [],
        remove_attachments: [],
    });

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [existingAttachments, setExistingAttachments] = useState<Attachment[]>(announcement.attachments || []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setSelectedFiles(files);
        setData('attachments', files);
    };

    const removeFile = (index: number) => {
        const newFiles = selectedFiles.filter((_, i) => i !== index);
        setSelectedFiles(newFiles);
        setData('attachments', newFiles);
    };

    const removeExistingAttachment = (attachmentId: number) => {
        setExistingAttachments(existingAttachments.filter(att => att.attachment_id !== attachmentId));
        setData('remove_attachments', [...data.remove_attachments, attachmentId]);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(update.url({ announcement: announcement.announcement_id }), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={`Edit: ${announcement.title}`} />

            <div className="container mx-auto px-4 py-8">
                <div className="mb-6">
                    <Link href={show.url({ announcement: announcement.announcement_id })}>
                        <Button variant="ghost">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Announcement
                        </Button>
                    </Link>
                </div>

                <div className="max-w-4xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Edit Announcement</CardTitle>
                            <p className="text-sm text-gray-600">
                                Update content, audience, and attachments. Changes apply immediately after saving.
                            </p>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <Label htmlFor="title">Title *</Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        className={errors.title ? 'border-red-500' : ''}
                                    />
                                    {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="message">Message *</Label>
                                    <Textarea
                                        id="message"
                                        rows={6}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        placeholder="Enter the announcement content..."
                                        className={errors.message ? 'border-red-500' : ''}
                                    />
                                    {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message}</p>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="target_type">Target Audience *</Label>
                                        <Select value={data.target_type} onValueChange={(value) => setData('target_type', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select target audience" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Employees (Company-wide)</SelectItem>
                                                <SelectItem value="department">Specific Department</SelectItem>
                                                <SelectItem value="role">Specific Role</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.target_type && <p className="text-red-500 text-sm mt-1">{errors.target_type}</p>}
                                    </div>

                                    {data.target_type === 'department' && (
                                        <div>
                                            <Label htmlFor="target_department_id">Department *</Label>
                                            <Select value={data.target_department_id} onValueChange={(value) => setData('target_department_id', value)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select department" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {departments.map((dept) => (
                                                        <SelectItem key={dept.department_id} value={dept.department_id.toString()}>
                                                            {dept.department_name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.target_department_id && <p className="text-red-500 text-sm mt-1">{errors.target_department_id}</p>}
                                        </div>
                                    )}

                                    {data.target_type === 'role' && (
                                        <div>
                                            <Label htmlFor="target_role_id">Role *</Label>
                                            <Select value={data.target_role_id} onValueChange={(value) => setData('target_role_id', value)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {roles.map((role) => (
                                                        <SelectItem key={role.role_id} value={role.role_id.toString()}>
                                                            {role.role_name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.target_role_id && <p className="text-red-500 text-sm mt-1">{errors.target_role_id}</p>}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_active"
                                        checked={Boolean(data.is_active)}
                                        onCheckedChange={(checked) => setData('is_active', Boolean(checked))}
                                    />
                                    <Label htmlFor="is_active">Published</Label>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Unpublished announcements are hidden from employees.
                                </p>

                                {/* Existing Attachments */}
                                {existingAttachments.length > 0 && (
                                    <div>
                                        <Label>Current Attachments</Label>
                                        <div className="mt-2 space-y-2">
                                            {existingAttachments.map((attachment) => (
                                                <div key={attachment.attachment_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        {attachment.is_image ? (
                                                            <Image className="w-5 h-5 text-blue-600" />
                                                        ) : (
                                                            <FileText className="w-5 h-5 text-red-600" />
                                                        )}
                                                        <div>
                                                            <div className="font-medium">{attachment.file_name}</div>
                                                            <div className="text-sm text-gray-600">
                                                                {attachment.file_size_human}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeExistingAttachment(attachment.attachment_id)}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <Label htmlFor="attachments">Add New Attachments (optional)</Label>
                                    <div className="mt-2">
                                        <Input
                                            id="attachments"
                                            type="file"
                                            multiple
                                            accept=".pdf,.jpg,.jpeg,.png,.gif"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                        <Label htmlFor="attachments">
                                            <Button type="button" variant="outline" className="cursor-pointer">
                                                <Upload className="w-4 h-4 mr-2" />
                                                Choose Files
                                            </Button>
                                        </Label>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Supported formats: PDF, JPG, PNG, GIF (max 10MB each). Downloads require login.
                                        </p>
                                    </div>

                                    {selectedFiles.length > 0 && (
                                        <div className="mt-4 space-y-2">
                                            {selectedFiles.map((file, index) => (
                                                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                    <span className="text-sm">{file.name}</span>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeFile(index)}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Announcement'}
                                    </Button>
                                    <Link href={show.url(announcement.announcement_id)}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}