import { Link } from '@inertiajs/react';
import { ArrowUpRight, Palette, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { usePlatform } from '../../hooks/usePlatform';
export function QuickLinks() {
    const { admin } = usePlatform();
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
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
            {links.map(({ label, text, path, icon: Icon }) => (
                <Link key={path} href={path} className="panel flex items-center gap-3 p-4 hover:border-[var(--accent)]">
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
    );
}
