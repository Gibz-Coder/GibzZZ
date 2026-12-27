import { Link } from '@inertiajs/react';
import { Palette, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { Badge } from '../../components/ui/Feedback';
import { usePlatform } from '../../hooks/usePlatform';

export function QuickLinks() {
    const { admin } = usePlatform();
    const links = [
        { label: 'Profile', path: '/settings/profile', icon: UserRound },
        { label: 'Security', path: '/settings/security', icon: ShieldCheck },
        { label: 'Appearance', path: '/settings/appearance', icon: Palette },
        ...(admin ? [{label: 'Administration',path: '/administration',icon: SlidersHorizontal}] : []),
    ];
    return (
        <div className="flex flex-wrap items-center justify-between gap-1">
            <div className="flex items-center gap-2">
                <h2 className="section-title">Operations overview</h2>
                <Badge tone="info">Sample data</Badge>
            </div>
            <nav aria-label="Account shortcuts" className="flex flex-wrap items-center gap-x-3 text-xs font-medium">
                {links.map(({ label, path, icon: Icon }) => (
                    <Link key={path} href={path} className="muted flex min-h-8 items-center gap-1.5 hover:underline">
                        <Icon size={14} />{label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
