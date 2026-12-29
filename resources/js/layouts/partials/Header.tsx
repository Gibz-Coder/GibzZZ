import type { ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { ThemeToggle } from '../../components/ui/ThemeControls';
import { UserMenu } from './UserMenu';
import type { User } from '../../types/user';
export type HeaderExtras = { badge?: ReactNode; actions?: ReactNode };
export function Header({
    title,
    user,
    onOpen,
    extras,
}: {
    title: string;
    user: User;
    onOpen?: () => void;
    extras?: HeaderExtras;
}) {
    return (
        <header className="platform-header flex min-h-12 flex-wrap items-center gap-x-3 px-4 py-1 lg:px-6">
            {onOpen && (
                <button className="lg:hidden" onClick={onOpen} aria-label="Open sidebar">
                    <Menu size={20} />
                </button>
            )}
            <div className="platform-heading flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="font-semibold">{title}</h1>
                {extras?.badge}
            </div>
            {extras?.actions}
            <div className="lg:hidden">
                <UserMenu user={user} compact />
            </div>
            <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-5 w-px bg-[var(--divider)]" />
                <ThemeToggle />
            </div>
        </header>
    );
}
