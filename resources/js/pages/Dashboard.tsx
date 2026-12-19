import { AppLayout, type User } from '../layouts/AppLayout';

export default function Dashboard({ user }: { user: User }) {
    const pattern =
        'rounded-lg border border-neutral-200 dark:border-neutral-800 bg-[repeating-linear-gradient(135deg,transparent_0_5px,currentColor_5px_6px)] text-neutral-200 dark:text-neutral-800';
    return (
        <AppLayout title="Dashboard" user={user}>
            <div aria-hidden="true" className="grid gap-3 md:grid-cols-3">
                {[1, 2, 3].map((id) => (
                    <div key={id} className={pattern + ' aspect-video'} />
                ))}
            </div>
            <div aria-hidden="true" className={pattern + ' mt-3 min-h-52 flex-1'} />
        </AppLayout>
    );
}
