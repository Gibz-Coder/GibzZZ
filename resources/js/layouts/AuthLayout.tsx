import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Logo } from '../components/Logo';
import { Theme } from './Theme';

export function AuthLayout({
    title,
    heading = title,
    description,
    children,
    footer,
}: {
    title: string;
    heading?: string;
    description: string;
    children: ReactNode;
    footer: ReactNode;
}) {
    const { status } = usePage<{ status?: string }>().props;
    return (
        <Theme>
            <Head title={title + ' - Laravel'} />
            <main className="flex min-h-dvh items-center justify-center bg-linear-to-b from-white to-neutral-50 p-6 dark:from-neutral-950 dark:to-neutral-900">
                <div className="grid w-full max-w-sm gap-6">
                    <header className="text-center">
                        <Link href="/" aria-label="Home" className="mx-auto mb-3 grid size-9 place-items-center">
                            <Logo className="size-9" />
                        </Link>
                        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
                        <p className="mt-2 text-neutral-600 dark:text-neutral-300">{description}</p>
                    </header>
                    {status && (
                        <p role="status" className="text-center text-green-700 dark:text-green-400">
                            {status}
                        </p>
                    )}
                    {children}
                    <p className="text-center text-neutral-600 dark:text-neutral-400">{footer}</p>
                </div>
            </main>
        </Theme>
    );
}

export function Field({
    name,
    label,
    autoComplete,
    autoFocus,
    forgot,
    email,
    defaultValue,
    onChange,
}: {
    name: 'name' | 'email' | 'password' | 'password_confirmation' | 'current_password';
    label: string;
    autoComplete: string;
    autoFocus?: boolean;
    forgot?: boolean;
    email?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
}) {
    const [shown, setShown] = useState(false);
    const password = name.includes('password');
    const error = usePage().props.errors[name];
    const Icon = shown ? EyeOff : Eye;
    return (
        <div>
            <div className="mb-2 flex justify-between font-medium leading-[18px]">
                <label htmlFor={name}>{label}</label>
                {forgot && (
                    <Link className="auth-link" href="/forgot-password">
                        Forgot your password?
                    </Link>
                )}
            </div>
            <div className="relative">
                <input
                    id={name}
                    name={name}
                    type={password && !shown ? 'password' : name === 'email' ? 'email' : 'text'}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    required
                    readOnly={!!email}
                    defaultValue={email ?? defaultValue}
                    onChange={(event) => onChange?.(event.target.value)}
                    placeholder={name === 'name' ? 'Full name' : name === 'email' ? 'email@example.com' : label}
                    aria-invalid={!!error}
                    aria-describedby={error ? name + '-error' : undefined}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white pr-10 pl-3 shadow-xs outline-offset-2 placeholder:text-neutral-500 focus:outline-2 aria-invalid:border-red-500 dark:border-neutral-700 dark:bg-neutral-800 dark:placeholder:text-neutral-400"
                />
                {password && (
                    <button
                        type="button"
                        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-neutral-500 hover:text-current dark:text-neutral-400"
                        aria-label={(shown ? 'Hide ' : 'Show ') + label.toLowerCase()}
                        onClick={() => setShown(!shown)}
                    >
                        <Icon size={18} />
                    </button>
                )}
            </div>
            {error && (
                <p id={name + '-error'} role="alert" className="mt-2 text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Submit({ processing, children }: { processing: boolean; children: ReactNode }) {
    return (
        <button
            type="submit"
            disabled={processing}
            className="h-10 rounded-lg bg-neutral-950 font-medium text-white hover:opacity-90 disabled:opacity-60 dark:bg-white dark:text-neutral-950"
        >
            {children}
        </button>
    );
}
