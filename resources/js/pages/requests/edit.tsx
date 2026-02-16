import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { update, show } from '@/routes/requests';

interface Request {
    request_id: number;
    subject: string;
    description: string;
    request_type: {
        request_type_id: number;
        type_name: string;
    };
}

interface EditProps {
    request: Request;
    formData: Record<string, unknown>;
}

export default function Edit({ request, formData }: EditProps) {
    const { data, setData, put, processing, errors } = useForm<{
        subject: string;
        description: string;
        form_data: Record<string, any>;
    }>({
        subject: request.subject,
        description: request.description || '',
        form_data: formData,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(update.url(request.request_id));
    };

    return (
        <>
            <Head title={`Edit Request #${request.request_id}`} />

            <div className="max-w-2xl mx-auto space-y-6 py-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Edit Request #{request.request_id}</h1>
                        <p className="text-muted-foreground mt-2">
                            Update your request details. Changes apply immediately after saving.
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={show.url(request.request_id)}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Request
                        </Link>
                    </Button>
                </div>

                {/* Info Card */}
                <Card className="bg-amber-50 border-amber-200">
                    <CardContent className="pt-6">
                        <div className="space-y-2 text-sm">
                            <p><strong>📝 Draft Status:</strong> You can edit this draft request while it remains unsaved. Once you submit it, editing will no longer be available.</p>
                            <p><strong>🔒 Form Fields:</strong> Type-specific fields cannot be edited after creation. If needed, cancel this request and create a new one instead.</p>
                        </div>
                    </CardContent>
                </Card>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="subject">
                                    Subject <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="subject"
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                    placeholder="Brief description of your request"
                                    required
                                />
                                {errors.subject && (
                                    <p className="text-sm text-red-500">{errors.subject}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Detailed description of your request"
                                    rows={4}
                                />
                                {errors.description && (
                                    <p className="text-sm text-red-500">{errors.description}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Note about form data */}
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-sm text-muted-foreground">
                                Note: Form data fields cannot be edited after the request is created.
                                If you need to change form data, please cancel this request and create a new one.
                            </p>
                        </CardContent>
                    </Card>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            Update Request
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}