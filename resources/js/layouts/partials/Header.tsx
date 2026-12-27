import { Menu } from 'lucide-react';
import { ThemeToggle } from '../../components/ui/ThemeControls';
import { UserMenu } from './UserMenu';
import type { User } from '../../types/user';
export function Header({ title, user, onOpen }: { title: string; user: User; onOpen: () => void }) {
    return (
        <header className="platform-header flex h-12 items-center gap-3 px-4 lg:px-6">
            <button className="lg:hidden" onClick={onOpen} aria-label="Open sidebar">
                <Menu size={20} />
            </button>
            <h1 className="grow font-semibold">{title}</h1>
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
