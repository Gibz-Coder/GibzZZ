import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppLayout, type User } from './AppLayout';

export function SettingsLayout({ user, heading, children }: { user: User; heading: string; children: ReactNode }) {
    const active = usePage().component;
    return (
        <AppLayout user={user} title="Settings">
            <header className="mb-6 border-b border-neutral-200 pb-6 dark:border-neutral-800">
                <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
                <p className="mt-1 text-neutral-600 dark:text-neutral-400">Manage your profile and account settings</p>
            </header>
            <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
                <nav aria-label="Settings" className="flex flex-wrap gap-1 lg:w-56 lg:flex-col">
                    {['Profile', 'Security', 'Appearance'].map((item) => (
                        <Link
                            key={item}
                            href={'/settings/' + item.toLowerCase()}
                            aria-current={active === item ? 'page' : undefined}
                            className="rounded-lg px-3 py-2 text-left font-medium hover:bg-neutral-100 aria-[current=page]:bg-neutral-100 dark:hover:bg-neutral-800 dark:aria-[current=page]:bg-neutral-800"
                        >
                            {item}
                        </Link>
                    ))}
                </nav>
                <section className="w-full max-w-xl">
                    <h2 className="text-xl font-semibold">{heading}</h2>
                    {children}
                </section>
            </div>
        </AppLayout>
    );
}
