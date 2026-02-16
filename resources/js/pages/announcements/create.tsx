import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { store, index as announcementsIndex } from '@/routes/announcements';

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

interface CreateProps {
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
}

export default function Create({ departments, roles }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<AnnouncementFormData>({
        title: '',
        message: '',
        target_type: 'all',
        target_department_id: '',
        target_role_id: '',
        is_active: true,
        attachments: [],
    });

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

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

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(store.url(), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Create Announcement" />

            <div className="container mx-auto px-4 py-8">
                <div className="mb-6">
                    <Link href={announcementsIndex.url()}>
                        <Button variant="ghost">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Announcements
                        </Button>
                    </Link>
                </div>

                <div className="max-w-4xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Create New Announcement</CardTitle>
                            <p className="text-sm text-gray-600">
                                Publish updates to employees with clear targeting and secure attachments.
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
                                    <Label htmlFor="is_active">Publish immediately</Label>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Uncheck to save as draft. Draft announcements are hidden from employees.
                                </p>

                                <div>
                                    <Label htmlFor="attachments">Attachments (optional)</Label>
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
                                        {processing ? 'Creating...' : 'Create Announcement'}
                                    </Button>
                                    <Link href={announcementsIndex.url()}>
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