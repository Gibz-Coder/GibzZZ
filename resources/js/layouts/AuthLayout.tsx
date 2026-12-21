import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState, type KeyboardEventHandler, type ReactNode } from 'react';
import { Logo, usePlatform, Wordmark } from '../components/Logo';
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
    description?: string;
    children: ReactNode;
    footer: ReactNode;
}) {
    const { brand } = usePlatform();
    const { status } = usePage<{ status?: string }>().props;
    return (
        <Theme>
            <Head title={title + ' - ' + brand.name} />
            <main className="flex min-h-dvh items-center justify-center auth-shell p-6 ">
                <div className="grid w-full max-w-sm gap-6">
                    <header className="text-center">
                        <Link href="/" aria-label="Home" className="mx-auto mb-5 flex w-fit items-center gap-2 text-xl">
                            <Logo className="size-9" />
                            <Wordmark />
                        </Link>
                        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
                        {description && <p className="mt-2 text-neutral-600 dark:text-neutral-300">{description}</p>}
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
    required = true,
    domain,
    feedback,
    defaultValue,
    onChange,
    onKeyDown,
}: {
    name: 'employee_id' | 'name' | 'email' | 'password' | 'password_confirmation' | 'current_password';
    label: string;
    autoComplete: string;
    autoFocus?: boolean;
    forgot?: boolean;
    email?: string;
    required?: boolean;
    domain?: string;
    feedback?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
}) {
    const [shown, setShown] = useState(false);
    const [fullEmail, setFullEmail] = useState(false);
    const password = name.includes('password');
    const serverError = usePage().props.errors[name];
    const error = feedback ?? serverError;
    const Icon = shown ? EyeOff : Eye;
    return (
        <div className="grid grid-cols-[1fr_auto] gap-y-2">
            <label className="font-medium leading-[18px]" htmlFor={name}>
                {label}
            </label>
            <div className="relative col-span-2 flex min-w-0">
                <input
                    id={name}
                    name={name}
                    type={password && !shown ? 'password' : name === 'email' && !domain ? 'email' : 'text'}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    required={required}
                    readOnly={!!email}
                    defaultValue={email ?? defaultValue}
                    onChange={(event) => {
                        if (domain) setFullEmail(event.target.value.includes('@'));
                        onChange?.(event.target.value);
                    }}
                    onKeyDown={onKeyDown}
                    maxLength={name === 'employee_id' && autoComplete === 'off' ? 8 : undefined}
                    inputMode={name === 'employee_id' && autoComplete === 'off' ? 'numeric' : undefined}
                    placeholder={
                        domain
                            ? 'Knox ID'
                            : name === 'name'
                              ? 'Full name'
                              : name === 'email'
                                ? 'email@example.com'
                                : label
                    }
                    aria-invalid={!!error}
                    aria-describedby={error ? name + '-error' : undefined}
                    className={
                        (domain && !fullEmail ? 'rounded-l-lg pr-2' : 'rounded-lg pr-10') +
                        ' h-10 min-w-0 w-full border border-neutral-300 bg-white pl-3 shadow-xs outline-offset-2 placeholder:text-neutral-500 focus:outline-2 aria-invalid:border-red-500 dark:border-neutral-700 dark:bg-neutral-800 dark:placeholder:text-neutral-400'
                    }
                />
                {domain && !fullEmail && (
                    <span className="flex shrink-0 items-center rounded-r-lg border border-l-0 border-neutral-300 bg-neutral-100 px-3 text-sm dark:border-neutral-700 dark:bg-neutral-900">
                        {domain}
                    </span>
                )}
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
            {forgot && (
                <Link className="auth-link col-start-2 row-start-1 font-medium leading-[18px]" href="/forgot-password">
                    Forgot your password?
                </Link>
            )}
            {error && (
                <p id={name + '-error'} role="alert" className="col-span-2 text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Submit({ processing, children }: { processing: boolean; children: ReactNode }) {
    return (
        <button type="submit" disabled={processing} className="primary h-10">
            {children}
        </button>
    );
}
