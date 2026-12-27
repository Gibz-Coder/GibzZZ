import { Alert } from '../components/ui/Feedback';
import { Head, Link, usePage } from '@inertiajs/react';

import { type ReactNode } from 'react';
import { Logo } from '../components/branding/Logo';
import { usePlatform } from '../hooks/usePlatform';
import { Wordmark } from '../components/branding/Wordmark';
import { Theme } from '../providers/ThemeProvider';

export function AuthLayout({
    title,
    heading = title,
    description,
    children,
    footer,
}: {
    title: string;
    heading?: string;
    description?: string;
    children: ReactNode;
    footer: ReactNode;
}) {
    const { brand } = usePlatform();
    const { status } = usePage<{ status?: string }>().props;
    return (
        <Theme>
            <Head title={title + ' - ' + brand.name} />
            <main className="flex min-h-dvh items-center justify-center auth-shell spacious p-6">
                <div className="grid w-full max-w-sm gap-6">
                    <header className="text-center">
                        <Link href="/" aria-label="Home" className="mx-auto mb-5 flex w-fit items-center gap-2 text-xl">
                            <Logo className="size-9" />
                            <Wordmark />
                        </Link>
                        <h1 className="page-title">{heading}</h1>
                        {description && <p className="mt-2 muted">{description}</p>}
                    </header>
                    {status && <Alert tone="success">{status}</Alert>}
                    {children}
                    <p className="text-center muted">{footer}</p>
                </div>
            </main>
        </Theme>
    );
}
