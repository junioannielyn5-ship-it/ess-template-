import { Head, Link, useForm, router } from '@inertiajs/react';
import { Save, Send } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { index, store } from '@/routes/requests';

interface FormField {
    name: string;
    type: string;
    label: string;
    required?: boolean;
    options?: Array<{ value: string; label: string }>;
}

interface RequestType {
    request_type_id: number;
    type_name: string;
    form_fields: FormField[];
}

interface SelectedType {
    request_type_id: number;
    type_name: string;
    form_fields: FormField[];
}

interface CreateProps {
    requestTypes: RequestType[];
    selectedType?: SelectedType;
}

export default function Create({ requestTypes, selectedType }: CreateProps) {
    const [selectedRequestType, setSelectedRequestType] = useState<RequestType | null>(
        selectedType || null
    );
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { data, setData, errors } = useForm<{
        request_type_id: string;
        subject: string;
        description: string;
        form_data: Record<string, any>;
        is_draft: boolean;
    }>({
        request_type_id: selectedType?.request_type_id?.toString() || '',
        subject: '',
        description: '',
        form_data: {},
        is_draft: false,
    });

    const handleRequestTypeChange = (value: string) => {
        const type = requestTypes.find(rt => rt.request_type_id.toString() === value);
        setSelectedRequestType(type || null);
        setData('request_type_id', value);
        setData('form_data', {});
    };

    const handleFormDataChange = (fieldName: string, value: any) => {
        setData('form_data', {
            ...data.form_data,
            [fieldName]: value,
        });
    };

    const handleSaveAsDraft = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        router.post(store.url(), {
            ...data,
            is_draft: true,
        }, {
            preserveScroll: true,
            onFinish: () => setIsSubmitting(false),
        });
    };

    const handleSubmitRequest = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        router.post(store.url(), {
            ...data,
            is_draft: false,
        }, {
            preserveScroll: true,
            onFinish: () => setIsSubmitting(false),
        });
    };

    const renderFormField = (field: FormField) => {
        const fieldName = field.name;
        const fieldValue = data.form_data[fieldName] || '';

        switch (field.type) {
            case 'text':
            case 'email':
            case 'number':
                return (
                    <div key={fieldName} className="space-y-2">
                        <Label htmlFor={fieldName}>
                            {field.label}
                            {field.required && <span className="text-red-500">*</span>}
                        </Label>
                        <Input
                            id={fieldName}
                            type={field.type}
                            value={fieldValue}
                            onChange={(e) => handleFormDataChange(fieldName, e.target.value)}
                            required={field.required}
                        />
                        {errors[`form_data.${fieldName}`] && (
                            <p className="text-sm text-red-500">{errors[`form_data.${fieldName}`]}</p>
                        )}
                    </div>
                );

            case 'textarea':
                return (
                    <div key={fieldName} className="space-y-2">
                        <Label htmlFor={fieldName}>
                            {field.label}
                            {field.required && <span className="text-red-500">*</span>}
                        </Label>
                        <Textarea
                            id={fieldName}
                            value={fieldValue}
                            onChange={(e) => handleFormDataChange(fieldName, e.target.value)}
                            required={field.required}
                        />
                        {errors[`form_data.${fieldName}`] && (
                            <p className="text-sm text-red-500">{errors[`form_data.${fieldName}`]}</p>
                        )}
                    </div>
                );

            case 'select':
                return (
                    <div key={fieldName} className="space-y-2">
                        <Label htmlFor={fieldName}>
                            {field.label}
                            {field.required && <span className="text-red-500">*</span>}
                        </Label>
                        <Select
                            value={fieldValue}
                            onValueChange={(value) => handleFormDataChange(fieldName, value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                            </SelectTrigger>
                            <SelectContent>
                                {field.options?.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors[`form_data.${fieldName}`] && (
                            <p className="text-sm text-red-500">{errors[`form_data.${fieldName}`]}</p>
                        )}
                    </div>
                );

            case 'date':
                return (
                    <div key={fieldName} className="space-y-2">
                        <Label htmlFor={fieldName}>
                            {field.label}
                            {field.required && <span className="text-red-500">*</span>}
                        </Label>
                        <Input
                            id={fieldName}
                            type="date"
                            value={fieldValue}
                            onChange={(e) => handleFormDataChange(fieldName, e.target.value)}
                            required={field.required}
                        />
                        {errors[`form_data.${fieldName}`] && (
                            <p className="text-sm text-red-500">{errors[`form_data.${fieldName}`]}</p>
                        )}
                    </div>
                );

            case 'checkbox':
                return (
                    <div key={fieldName} className="flex items-center space-x-2">
                        <Checkbox
                            id={fieldName}
                            checked={fieldValue || false}
                            onCheckedChange={(checked) => handleFormDataChange(fieldName, checked)}
                        />
                        <Label htmlFor={fieldName}>
                            {field.label}
                            {field.required && <span className="text-red-500">*</span>}
                        </Label>
                        {errors[`form_data.${fieldName}`] && (
                            <p className="text-sm text-red-500">{errors[`form_data.${fieldName}`]}</p>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <>
            <Head title="Create Request" />

            <div className="max-w-2xl mx-auto space-y-6 py-8 pb-24">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Create New Request</h1>
                        <p className="text-muted-foreground mt-2">
                            Fill out the form below to create a new request. You can save as draft and submit later, or submit immediately for approval.
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={index.url()}>
                            Back to Requests
                        </Link>
                    </Button>
                </div>

                {/* Info Card */}
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                        <div className="space-y-2 text-sm">
                            <p><strong>💾 Save as Draft:</strong> Save your request without submitting. Draft requests remain editable and private.</p>
                            <p><strong>📤 Submit Request:</strong> Send your request to the approval queue. Submitted requests cannot be edited and will be reviewed by your manager or HR.</p>
                        </div>
                    </CardContent>
                </Card>

                <form onSubmit={handleSubmitRequest} className="space-y-6">
                    {/* Request Type Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Request Type</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="request_type_id">
                                    Select Request Type <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={data.request_type_id}
                                    onValueChange={handleRequestTypeChange}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose a request type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {requestTypes.map((type) => (
                                            <SelectItem key={type.request_type_id} value={type.request_type_id.toString()}>
                                                {type.type_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.request_type_id && (
                                    <p className="text-sm text-red-500">{errors.request_type_id}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <p className="text-sm text-muted-foreground mt-2">Provide a clear subject and description for your request.</p>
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

                    {/* Dynamic Form Fields */}
                    {selectedRequestType && selectedRequestType.form_fields && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{selectedRequestType.type_name} Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {selectedRequestType.form_fields.map(renderFormField)}
                            </CardContent>
                        </Card>
                    )}

                    {/* Submit Buttons */}
                    <div className="flex justify-end space-x-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleSaveAsDraft}
                            disabled={isSubmitting}
                        >
                            <Save className="mr-2 h-4 w-4" />
                            Save as Draft
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            <Send className="mr-2 h-4 w-4" />
                            Submit Request
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}