import { Link } from '@inertiajs/react';
import { Palette, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { usePlatform } from '../../hooks/usePlatform';

export function QuickLinks() {
    const { admin } = usePlatform();
    const links = [
        { label: 'Profile', path: '/settings/profile', icon: UserRound },
        { label: 'Security', path: '/settings/security', icon: ShieldCheck },
        { label: 'Appearance', path: '/settings/appearance', icon: Palette },
        ...(admin ? [{ label: 'Administration', path: '/administration', icon: SlidersHorizontal }] : []),
    ];
    return (
        <nav
            aria-label="Account shortcuts"
            className="flex flex-wrap items-center gap-x-3 text-xs font-medium max-[1120px]:order-last max-[1120px]:w-full max-[1120px]:justify-around max-[390px]:grid max-[390px]:grid-cols-2"
        >
            {links.map(({ label, path, icon: Icon }) => (
                <Link key={path} href={path} className="muted flex min-h-8 items-center gap-1.5 hover:underline">
                    <Icon size={14} />
                    {label}
                </Link>
            ))}
        </nav>
    );
}
