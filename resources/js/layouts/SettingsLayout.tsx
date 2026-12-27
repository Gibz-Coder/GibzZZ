import { PageHeader } from '../components/ui/Surface';
import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppLayout } from './AppLayout';
import { type User } from '../types/user';

export function SettingsLayout({ user, heading, children }: { user: User; heading: string; children: ReactNode }) {
    const active = usePage().component;
    return (
        <AppLayout user={user} title="Settings">
            <PageHeader title="Settings" description="Manage your profile and account settings" />
            <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
                <nav aria-label="Settings" className="flex flex-wrap gap-1 lg:w-56 lg:flex-col">
                    {['Profile', 'Security', 'Appearance'].map((item) => (
                        <Link
                            key={item}
                            href={'/settings/' + item.toLowerCase()}
                            aria-current={active === 'settings/' + item ? 'page' : undefined}
                            className="rounded-lg px-3 py-2 text-left font-medium hover:bg-neutral-100 aria-[current=page]:bg-neutral-100 dark:hover:bg-neutral-800 dark:aria-[current=page]:bg-neutral-800"
                        >
                            {item}
                        </Link>
                    ))}
                </nav>
                <section className="w-full max-w-xl">
                    <h2 className="section-title">{heading}</h2>
                    {children}
                </section>
            </div>
        </AppLayout>
    );
}
