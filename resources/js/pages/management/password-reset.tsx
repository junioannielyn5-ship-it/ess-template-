import { Head, useForm, router } from '@inertiajs/react';
import {
    KeyRound,
    Search,
    Shield,
    AlertTriangle,
    Check,
    Copy,
    Eye,
    EyeOff,
    RefreshCw,
    Mail,
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useFlash } from '@/hooks/use-auth';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface UserForReset {
    id: number;
    name: string;
    email: string;
    role: string;
    employee_id: string | null;
    department: string | null;
    status: 'active' | 'inactive';
}

interface Props {
    users: UserForReset[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Management', href: '/management' },
    { title: 'Password Reset', href: '/management/password-reset' },
];

export default function PasswordReset({ users }: Props) {
    const flash = useFlash();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUser, setSelectedUser] = useState<UserForReset | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [tempPassword, setTempPassword] = useState<string | null>(null);
    const [copiedPassword, setCopiedPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
        password_confirmation: '',
        notify_user: true,
        force_change: true,
    });

    // Filter users based on search query
    const filteredUsers = useMemo(() => {
        if (!searchQuery.trim()) {
            return users;
        }

        const query = searchQuery.toLowerCase();
        return users.filter(
            (user) =>
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                (user.employee_id && user.employee_id.toLowerCase().includes(query)) ||
                (user.department && user.department.toLowerCase().includes(query))
        );
    }, [users, searchQuery]);

    const openResetDialog = (user: UserForReset) => {
        setSelectedUser(user);
        setIsDialogOpen(true);
        setTempPassword(null);
        reset();
    };

    const closeDialog = () => {
        setIsDialogOpen(false);
        setSelectedUser(null);
        setTempPassword(null);
        setCopiedPassword(false);
        reset();
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedUser) return;

        post(`/management/password-reset/${selectedUser.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                closeDialog();
            },
        });
    };

    const handleGenerateTemporary = () => {
        if (!selectedUser) return;

        router.post(
            `/management/password-reset/${selectedUser.id}/generate`,
            {},
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    // The temp password would be in flash data
                    const flashData = page.props.flash as { tempPassword?: string };
                    if (flashData?.tempPassword) {
                        setTempPassword(flashData.tempPassword);
                    }
                },
            }
        );
    };

    const copyToClipboard = async () => {
        if (!tempPassword) return;

        try {
            await navigator.clipboard.writeText(tempPassword);
            setCopiedPassword(true);
            setTimeout(() => setCopiedPassword(false), 2000);
        } catch (err) {
            console.error('Failed to copy password:', err);
        }
    };

    const getRoleBadgeVariant = (role: string) => {
        switch (role) {
            case 'System Admin':
                return 'destructive';
            case 'HR Admin':
                return 'default';
            case 'Manager':
                return 'secondary';
            default:
                return 'outline';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Password Reset" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <KeyRound className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-semibold">Password Reset</h1>
                        <p className="text-sm text-muted-foreground">
                            Reset passwords for employees who have forgotten or need new credentials
                        </p>
                    </div>
                </div>

                {/* Flash Messages */}
                {flash.success && (
                    <Alert className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200">
                        <Check className="h-4 w-4" />
                        <AlertDescription>{flash.success}</AlertDescription>
                    </Alert>
                )}

                {flash.error && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}

                {/* Security Notice */}
                <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
                    <Shield className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-800 dark:text-amber-200">
                        <strong>Security Notice:</strong> All password reset actions are logged for audit purposes.
                        Ensure you have proper authorization before resetting user passwords.
                    </AlertDescription>
                </Alert>

                {/* Users Table Card */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>User Accounts</CardTitle>
                                <CardDescription>
                                    Select a user to reset their password
                                </CardDescription>
                            </div>
                            <div className="relative w-72">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search by name, email, or ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Employee</TableHead>
                                        <TableHead>Employee ID</TableHead>
                                        <TableHead>Department</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredUsers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                                                {searchQuery ? 'No users found matching your search.' : 'No users available.'}
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <TableRow key={user.id}>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{user.name}</div>
                                                        <div className="text-sm text-muted-foreground">{user.email}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">
                                                    {user.employee_id || '-'}
                                                </TableCell>
                                                <TableCell>{user.department || '-'}</TableCell>
                                                <TableCell>
                                                    <Badge variant={getRoleBadgeVariant(user.role)}>
                                                        {user.role}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={user.status === 'active' ? 'outline' : 'secondary'}
                                                        className={
                                                            user.status === 'active'
                                                                ? 'border-green-500 text-green-700'
                                                                : 'border-gray-400 text-gray-600'
                                                        }
                                                    >
                                                        {user.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openResetDialog(user)}
                                                    >
                                                        <KeyRound className="mr-2 h-4 w-4" />
                                                        Reset Password
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Reset Password Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <KeyRound className="h-5 w-5" />
                            Reset Password
                        </DialogTitle>
                        <DialogDescription>
                            Reset password for <strong>{selectedUser?.name}</strong> ({selectedUser?.email})
                        </DialogDescription>
                    </DialogHeader>

                    {tempPassword ? (
                        <div className="space-y-4">
                            <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                                <Check className="h-4 w-4 text-green-600" />
                                <AlertDescription className="text-green-800 dark:text-green-200">
                                    Temporary password generated successfully!
                                </AlertDescription>
                            </Alert>

                            <div className="space-y-2">
                                <Label>Temporary Password</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type={showPassword ? 'text' : 'password'}
                                        value={tempPassword}
                                        readOnly
                                        className="font-mono"
                                    />
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={copyToClipboard}
                                    >
                                        {copiedPassword ? (
                                            <Check className="h-4 w-4 text-green-600" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Share this password securely with the user. They should change it on first login.
                                </p>
                            </div>

                            <DialogFooter>
                                <Button onClick={closeDialog}>Done</Button>
                            </DialogFooter>
                        </div>
                    ) : (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="password">New Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Enter new password"
                                            className="pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-sm text-destructive">{errors.password}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation">Confirm Password</Label>
                                    <Input
                                        id="password_confirmation"
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        placeholder="Confirm new password"
                                    />
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="notify_user"
                                        checked={data.notify_user}
                                        onCheckedChange={(checked) => setData('notify_user', !!checked)}
                                    />
                                    <Label htmlFor="notify_user" className="flex items-center gap-2 text-sm font-normal">
                                        <Mail className="h-4 w-4" />
                                        Notify user via email
                                    </Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="force_change"
                                        checked={data.force_change}
                                        onCheckedChange={(checked) => setData('force_change', !!checked)}
                                    />
                                    <Label htmlFor="force_change" className="text-sm font-normal">
                                        Require password change on next login
                                    </Label>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleGenerateTemporary}
                                    disabled={processing}
                                >
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Generate Random
                                </Button>

                                <div className="flex gap-2">
                                    <Button type="button" variant="ghost" onClick={closeDialog}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner className="mr-2" />}
                                        Reset Password
                                    </Button>
                                </div>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
