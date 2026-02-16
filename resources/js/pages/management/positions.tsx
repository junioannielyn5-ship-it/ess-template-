import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Briefcase, Plus, Edit, Trash2, Users } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { index as managementIndex } from '@/routes/management';
import { store, update, destroy } from '@/routes/management/positions';

interface Position {
    position_id: number;
    position_name: string;
    description?: string;
    salary_level?: string;
    employees_count?: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PositionsProps {
    positions: {
        data: Position[];
        current_page?: number;
        last_page?: number;
        links?: PaginationLink[];
    };
}

export default function Positions({ positions }: PositionsProps) {
    const { auth } = usePage<{ auth: { user: { is_system_admin: boolean; is_hr_admin: boolean } } }>().props;
    const canManage = auth.user.is_system_admin || auth.user.is_hr_admin;

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingPosition, setEditingPosition] = useState<Position | null>(null);

    const createForm = useForm({
        position_name: '',
        description: '',
        salary_level: '',
    });

    const editForm = useForm({
        position_name: '',
        description: '',
        salary_level: '',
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

    const handleEdit = (position: Position) => {
        setEditingPosition(position);
        editForm.setData({
            position_name: position.position_name,
            description: position.description || '',
            salary_level: position.salary_level || '',
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPosition) return;
        editForm.put(update.url({ position: editingPosition.position_id }), {
            onSuccess: () => {
                setEditingPosition(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = (position: Position) => {
        if (!position?.position_id) return;
        if (confirm(`Are you sure you want to delete "${position.position_name}"? This action cannot be undone.`)) {
            // Use fetch for delete since Inertia doesn't have a delete method
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (!csrfToken) {
                alert('CSRF token not found');
                return;
            }
            fetch(destroy.url({ position: position.position_id }), {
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
            <Head title="Position Management" />

            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Position Management</h1>
                        <p className="text-muted-foreground">Manage job positions and salary levels</p>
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
                                        Add Position
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleCreate}>
                                        <DialogHeader>
                                            <DialogTitle>Create Position</DialogTitle>
                                            <DialogDescription>
                                                Add a new job position to the organization.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div>
                                                <label className="text-sm font-medium">Position Name</label>
                                                <Input
                                                    value={createForm.data.position_name}
                                                    onChange={(e) => createForm.setData('position_name', e.target.value)}
                                                    placeholder="e.g., Software Engineer, Manager, Analyst"
                                                    required
                                                />
                                                {createForm.errors.position_name && (
                                                    <p className="text-sm text-red-500 mt-1">{createForm.errors.position_name}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Salary Level</label>
                                                <Input
                                                    value={createForm.data.salary_level}
                                                    onChange={(e) => createForm.setData('salary_level', e.target.value)}
                                                    placeholder="e.g., Level 3, Senior, Manager"
                                                />
                                                {createForm.errors.salary_level && (
                                                    <p className="text-sm text-red-500 mt-1">{createForm.errors.salary_level}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Description</label>
                                                <Textarea
                                                    value={createForm.data.description}
                                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                                    placeholder="Enter position description and responsibilities (optional)"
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
                                                Create Position
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                {/* Positions List */}
                <div className="grid gap-4">
                    {(positions.data ?? []).filter((p): p is Position => p != null && p.position_id != null).map((position) => (
                        <Card key={position.position_id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Briefcase className="w-5 h-5 text-muted-foreground" />
                                            <h3 className="text-lg font-semibold">{position.position_name}</h3>
                                            <Badge variant="secondary">
                                                <Users className="w-3 h-3 mr-1" />
                                                {position.employees_count ?? 0} employees
                                            </Badge>
                                            {position.salary_level && (
                                                <Badge variant="outline">{position.salary_level}</Badge>
                                            )}
                                        </div>
                                        {position.description && (
                                            <p className="text-muted-foreground">{position.description}</p>
                                        )}
                                    </div>
                                    {canManage && (
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEdit(position)}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(position)}
                                                disabled={!!(position.employees_count && position.employees_count > 0)}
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
                {positions.last_page && positions.last_page > 1 && (
                    <div className="flex justify-center mt-6">
                        <div className="flex gap-2">
                            {positions.links?.filter((link): link is PaginationLink & { url: string } => link.url !== null).map((link, index: number) => (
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

                {positions.data.length === 0 && (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No positions found</h3>
                            <p className="text-muted-foreground">Get started by creating your first position.</p>
                        </CardContent>
                    </Card>
                )}

                {/* Edit Dialog */}
                <Dialog open={!!editingPosition} onOpenChange={() => setEditingPosition(null)}>
                    <DialogContent>
                        <form onSubmit={handleUpdate}>
                            <DialogHeader>
                                <DialogTitle>Edit Position</DialogTitle>
                                <DialogDescription>
                                    Update position information.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <label className="text-sm font-medium">Position Name</label>
                                    <Input
                                        value={editForm.data.position_name}
                                        onChange={(e) => editForm.setData('position_name', e.target.value)}
                                        placeholder="e.g., Software Engineer, Manager, Analyst"
                                        required
                                    />
                                    {editForm.errors.position_name && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.position_name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Salary Level</label>
                                    <Input
                                        value={editForm.data.salary_level}
                                        onChange={(e) => editForm.setData('salary_level', e.target.value)}
                                        placeholder="e.g., Level 3, Senior, Manager"
                                    />
                                    {editForm.errors.salary_level && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.salary_level}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Description</label>
                                    <Textarea
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        placeholder="Enter position description and responsibilities (optional)"
                                        rows={3}
                                    />
                                    {editForm.errors.description && (
                                        <p className="text-sm text-red-500 mt-1">{editForm.errors.description}</p>
                                    )}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingPosition(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update Position
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
