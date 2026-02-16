import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Shield, Plus, Edit, Trash2, Users } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { index as managementIndex } from '@/routes/management';
import { store, update, destroy } from '@/routes/management/roles';

interface Role {
    role_id: number;
    role_name: string;
    description?: string;
    users_count?: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface RolesProps {
    roles: {
        data: Role[];
        current_page?: number;
        last_page?: number;
        links?: PaginationLink[];
    };
}

export default function Roles({ roles }: RolesProps) {
    const { auth } = usePage<{ auth: { user: { is_system_admin: boolean; is_hr_admin: boolean } } }>().props;
    const canManage = auth.user.is_system_admin || auth.user.is_hr_admin;

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);

    const createForm = useForm({
        role_name: '',
        description: '',
    });

    const editForm = useForm({
        role_name: '',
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

    const handleEdit = (role: Role) => {
        setEditingRole(role);
        editForm.setData({
            role_name: role.role_name,
            description: role.description || '',
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingRole) return;
        editForm.put(update.url({ role: editingRole.role_id }), {
            onSuccess: () => {
                setEditingRole(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = (role: Role) => {
        if (confirm(`Are you sure you want to delete "${role.role_name}"? This action cannot be undone.`)) {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (!csrfToken) {
                alert('CSRF token not found');
                return;
            }
            fetch(destroy.url({ role: role.role_id }), {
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
            <Head title="Role Management" />

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Role Management</h1>
                        <p className="text-muted-foreground">Manage user roles and permissions</p>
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
                                        Add Role
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleCreate}>
                                        <DialogHeader>
                                            <DialogTitle>Create Role</DialogTitle>
                                            <DialogDescription>
                                                Add a new role to the system.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div>
                                                <label className="text-sm font-medium">Role Name</label>
                                                <Input
                                                    value={createForm.data.role_name}
                                                    onChange={(e) => createForm.setData('role_name', e.target.value)}
                                                    placeholder="Enter role name"
                                                    required
                                                />
                                                {createForm.errors.role_name && (
                                                    <p className="text-sm text-red-500 mt-1">{createForm.errors.role_name}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Description</label>
                                                <Textarea
                                                    value={createForm.data.description}
                                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                                    placeholder="Enter role description (optional)"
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
                                                Create Role
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                {/* Roles List */}
                <div className="grid gap-4">
                    {roles.data.map((role: Role) => (
                        <Card key={role.role_id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Shield className="w-5 h-5 text-muted-foreground" />
                                            <h3 className="text-lg font-semibold">{role.role_name}</h3>
                                            <Badge variant="secondary">
                                                <Users className="w-3 h-3 mr-1" />
                                                {role.users_count ?? 0} users
                                            </Badge>
                                        </div>
                                        {role.description && (
                                            <p className="text-muted-foreground">{role.description}</p>
                                        )}
                                    </div>
                                    {canManage && (
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEdit(role)}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(role)}
                                                disabled={!!(role.users_count && role.users_count > 0)}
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
                {roles.last_page && roles.last_page > 1 && (
                    <div className="flex justify-center mt-8">
                        <div className="flex gap-2">
                            {roles.links?.filter((link): link is PaginationLink & { url: string } => link.url !== null).map((link, index: number) => (
                                <Link
                                    key={index}
                                    href={link.url}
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

                {roles.data.length === 0 && (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No roles found</h3>
                            <p className="text-muted-foreground">Get started by creating your first role.</p>
                        </CardContent>
                    </Card>
                )}

                {/* Edit Dialog */}
                <Dialog open={!!editingRole} onOpenChange={() => setEditingRole(null)}>
                    <DialogContent>
                        <form onSubmit={handleUpdate}>
                            <DialogHeader>
                                <DialogTitle>Edit Role</DialogTitle>
                                <DialogDescription>
                                    Update role information.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <label className="text-sm font-medium">Role Name</label>
                                    <Input
                                        value={editForm.data.role_name}
                                        onChange={(e) => editForm.setData('role_name', e.target.value)}
                                        placeholder="Enter role name"
                                        required
                                    />
                                    {editForm.errors.role_name && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.role_name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Description</label>
                                    <Textarea
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        placeholder="Enter role description (optional)"
                                        rows={3}
                                    />
                                    {editForm.errors.description && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.description}</p>
                                    )}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingRole(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update Role
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}