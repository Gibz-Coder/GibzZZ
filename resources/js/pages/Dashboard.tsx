import { Link } from '@inertiajs/react';
import { ArrowUpRight, Palette, ShieldCheck, SlidersHorizontal, UserRound, ScanLine } from 'lucide-react';
import { AppLayout, type User } from '../layouts/AppLayout';
import { CoverArt, usePlatform, Wordmark } from '../components/Logo';

export default function Dashboard({ user }: { user: User }) {
    const { brand, admin } = usePlatform();
    const links = [
        { label: 'Profile', text: 'Name and email', path: '/settings/profile', icon: UserRound },
        { label: 'Security', text: 'Update password', path: '/settings/security', icon: ShieldCheck },
        { label: 'Appearance', text: 'Theme and colors', path: '/settings/appearance', icon: Palette },
        ...(admin
            ? [
                  {
                      label: 'Administration',
                      text: 'Manage platform access',
                      path: '/administration',
                      icon: SlidersHorizontal,
                  },
              ]
            : []),
    ];
    return (
        <AppLayout title="Dashboard" user={user}>
            <section className="hero flex min-h-64 items-center overflow-hidden rounded-md border border-white/10 px-6 py-12 sm:min-h-80 sm:px-12">
                <CoverArt />
                <div className="relative hero-copy">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-[.16em] uppercase brand-ink">
                        <ScanLine size={18} />
                        {brand.subtitle}
                    </div>
                    <h2 className="my-3 text-5xl lg:text-6xl">
                        <Link href="/">
                            <Wordmark />
                        </Link>
                    </h2>
                    <p className="text-lg tracking-wide">{brand.tagline}</p>
                </div>
            </section>
            <h2 className="mt-7 mb-3 text-lg font-semibold">Welcome, {user.name}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
                {links.map(({ label, text, path, icon: Icon }) => (
                    <Link
                        key={path}
                        href={path}
                        className="panel flex items-center gap-3 p-4 hover:border-[var(--accent)]"
                    >
                        <span className="tint rounded p-2">
                            <Icon size={19} />
                        </span>
                        <div>
                            <strong>{label}</strong>
                            <p className="muted text-xs">{text}</p>
                        </div>
                        <ArrowUpRight className="ml-auto opacity-50" size={15} />
                    </Link>
                ))}
            </div>
        </AppLayout>
    );
}
