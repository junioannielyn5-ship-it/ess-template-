import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Building2, Plus, Edit, Trash2, Users } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { index as managementIndex } from '@/routes/management';
import { store, update, destroy } from '@/routes/management/departments';

interface Department {
    department_id: number;
    department_name: string;
    description?: string;
    employees_count?: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface DepartmentsProps {
    departments: {
        data: Department[];
        current_page?: number;
        last_page?: number;
        links?: PaginationLink[];
    };
}

export default function Departments({ departments }: DepartmentsProps) {
    const { auth } = usePage<{ auth: { user: { is_system_admin: boolean; is_hr_admin: boolean } } }>().props;
    const canManage = auth.user.is_system_admin || auth.user.is_hr_admin;

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

    const createForm = useForm({
        department_name: '',
        description: '',
    });

    const editForm = useForm({
        department_name: '',
        description: '',
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(store.url(), {
            onSuccess: () => {
                setIsCreateDialogOpen(false);
                createForm.reset();
            },
        });
    };

    const handleEdit = (department: Department) => {
        setEditingDepartment(department);
        editForm.setData({
            department_name: department.department_name,
            description: department.description || '',
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingDepartment) return;
        editForm.put(update.url({ department: editingDepartment.department_id }), {
            onSuccess: () => {
                setEditingDepartment(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = (department: Department) => {
        if (confirm(`Are you sure you want to delete "${department.department_name}"? This action cannot be undone.`)) {
            // Use fetch for delete since Inertia doesn't have a delete method
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (!csrfToken) {
                alert('CSRF token not found');
                return;
            }
            fetch(destroy.url({ department: department.department_id }), {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Content-Type': 'application/json',
                },
            }).then(() => {
                window.location.reload();
            });
        }
    };

    return (
        <>
            <Head title="Department Management" />

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Department Management</h1>
                        <p className="text-muted-foreground">Manage company departments and organizational structure</p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={managementIndex.url()}>
                            <Button variant="outline">
                                <Users className="w-4 h-4 mr-2" />
                                Employee Directory
                            </Button>
                        </Link>
                        {canManage && (
                            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Department
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleCreate}>
                                        <DialogHeader>
                                            <DialogTitle>Create Department</DialogTitle>
                                            <DialogDescription>
                                                Add a new department to the organization.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div>
                                                <label className="text-sm font-medium">Department Name</label>
                                                <Input
                                                    value={createForm.data.department_name}
                                                    onChange={(e) => createForm.setData('department_name', e.target.value)}
                                                    placeholder="Enter department name"
                                                    required
                                                />
                                                {createForm.errors.department_name && (
                                                    <p className="text-sm text-red-500 mt-1">{createForm.errors.department_name}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Description</label>
                                                <Textarea
                                                    value={createForm.data.description}
                                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                                    placeholder="Enter department description (optional)"
                                                    rows={3}
                                                />
                                                {createForm.errors.description && (
                                                    <p className="text-sm text-red-500 mt-1">{createForm.errors.description}</p>
                                                )}
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                                Cancel
                                            </Button>
                                            <Button type="submit" disabled={createForm.processing}>
                                                Create Department
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                {/* Departments List */}
                <div className="grid gap-4">
                    {(departments.data ?? []).filter(Boolean).map((department) => (
                        <Card key={department.department_id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Building2 className="w-5 h-5 text-muted-foreground" />
                                            <h3 className="text-lg font-semibold">{department.department_name}</h3>
                                            <Badge variant="secondary">
                                                <Users className="w-3 h-3 mr-1" />
                                                {department.employees_count ?? 0} employees
                                            </Badge>
                                        </div>
                                        {department.description && (
                                            <p className="text-muted-foreground">{department.description}</p>
                                        )}
                                    </div>
                                    {canManage && (
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEdit(department)}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(department)}
                                                disabled={!!(department.employees_count && department.employees_count > 0)}
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Pagination */}
                {departments.last_page && departments.last_page > 1 && (
                    <div className="flex justify-center mt-6">
                        <div className="flex gap-2">
                            {departments.links?.filter((link): link is PaginationLink & { url: string } => link.url !== null).map((link, index: number) => (
                                <Link
                                    key={index}
                                    href={link.url!}
                                    className={`px-3 py-2 border rounded ${
                                        link.active
                                            ? 'bg-blue-500 text-white border-blue-500'
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {departments.data.length === 0 && (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No departments found</h3>
                            <p className="text-muted-foreground">Get started by creating your first department.</p>
                        </CardContent>
                    </Card>
                )}

                {/* Edit Dialog */}
                <Dialog open={!!editingDepartment} onOpenChange={() => setEditingDepartment(null)}>
                    <DialogContent>
                        <form onSubmit={handleUpdate}>
                            <DialogHeader>
                                <DialogTitle>Edit Department</DialogTitle>
                                <DialogDescription>
                                    Update department information.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <label className="text-sm font-medium">Department Name</label>
                                    <Input
                                        value={editForm.data.department_name}
                                        onChange={(e) => editForm.setData('department_name', e.target.value)}
                                        placeholder="Enter department name"
                                        required
                                    />
                                    {editForm.errors.department_name && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.department_name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Description</label>
                                    <Textarea
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        placeholder="Enter department description (optional)"
                                        rows={3}
                                    />
                                    {editForm.errors.description && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.description}</p>
                                    )}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingDepartment(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update Department
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}