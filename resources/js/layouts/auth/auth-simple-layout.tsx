import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 p-6 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 md:p-10">
            <div className="w-full max-w-md">
                {/* Main Card */}
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-8 shadow-xl backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex flex-col gap-8">
                        {/* Logo and Branding */}
                        <div className="flex flex-col items-center gap-4">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-3 font-medium transition-transform hover:scale-105"
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 shadow-sm">
                                    <AppLogoIcon className="size-10 fill-current text-primary dark:text-primary" />
                                </div>
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                    {title}
                                </h1>
                                <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                                    {description}
                                </p>
                            </div>
                        </div>

                        {/* Form Content */}
                        <div className="w-full">{children}</div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
                    <p>Employee Self-Service Portal</p>
                    <p className="mt-1">© {new Date().getFullYear()} Your Company. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
}
