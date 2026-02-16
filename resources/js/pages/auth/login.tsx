import { Form, Head, useForm } from '@inertiajs/react';
import { AlertCircle, Shield, Lock } from 'lucide-react';
import TextLink from '@/components/text-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });
    return (
        <AuthLayout
            title="Welcome Back"
            description="Sign in to access your Employee Self-Service Portal"
        >
            <Head title="Log in" />

            {/* Success Status Message */}
            {status && (
                <Alert className="mb-4 border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200">
                    <Shield className="h-4 w-4" />
                    <AlertDescription>{status}</AlertDescription>
                </Alert>
            )}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post(store.url(), {
                        onSuccess: () => form.reset('password'),
                    });
                }}
                className="flex flex-col gap-6"
            >
                
                {/* Error Alert for failed login attempts */}
                {(form.errors.email || form.errors.password) && (
                    <Alert variant="destructive" className="mb-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            {form.errors.email || form.errors.password}
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="email" className="text-sm font-medium">
                            Email Address
                        </Label>
                        <div className="relative">
                            <Input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="Enter your work email"
                                className="h-11 pl-4"
                                disabled={form.processing}
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password" className="text-sm font-medium">
                                Password
                            </Label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="text-xs text-primary hover:underline"
                                    tabIndex={5}
                                >
                                    Forgot password?
                                </TextLink>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                id="password"
                                type="password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="h-11 pl-4"
                                disabled={form.processing}
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                        <Checkbox
                            id="remember"
                            checked={form.data.remember}
                            onCheckedChange={(checked) => form.setData('remember', checked as boolean)}
                            tabIndex={3}
                            className="rounded"
                        />
                        <Label 
                            htmlFor="remember" 
                            className="text-sm font-normal text-muted-foreground cursor-pointer"
                        >
                            Keep me signed in
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-2 h-11 w-full text-base font-medium"
                        tabIndex={4}
                        disabled={form.processing}
                        data-test="login-button"
                    >
                        {form.processing ? (
                            <>
                                <Spinner className="mr-2" />
                                Signing in...
                            </>
                        ) : (
                            'Sign In'
                        )}
                    </Button>
                </div>

                {canRegister && (
                    <div className="text-center text-sm text-muted-foreground">
                        Don't have an account?{' '}
                        <TextLink 
                            href={register()} 
                            tabIndex={5}
                            className="font-medium text-primary hover:underline"
                        >
                            Contact HR
                        </TextLink>
                    </div>
                )}

                {/* Security Notice */}
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Secure connection. Your data is protected.</span>
                </div>
            </form>
        </AuthLayout>
    );
}
