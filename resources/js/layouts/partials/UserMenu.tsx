import { Link } from '@inertiajs/react';
import { ChevronsUpDown, LogOut } from 'lucide-react';
import { useId } from 'react';
import type { User } from '../../types/user';
export function UserMenu({ user, compact = false }: { user: User; compact?: boolean }) {
    const id = useId();
    const initials = user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
    return (
        <>
            <button
                popoverTarget={id}
                aria-label={'Account menu for ' + user.name}
                className="flex w-full items-center gap-2 rounded-lg p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800"
            >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-neutral-200 font-semibold dark:bg-neutral-600">
                    {initials}
                </span>
                {!compact && (
                    <>
                        <span className="truncate">{user.name}</span>
                        <ChevronsUpDown size={16} className="ml-auto shrink-0" />
                    </>
                )}
            </button>
            <div
                popover="auto"
                id={id}
                className="fixed inset-auto top-12 right-3 w-60 panel p-3 text-sm shadow-lg lg:top-auto lg:right-auto lg:bottom-16 lg:left-3"
            >
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate muted">{user.email ?? user.employee_id}</p>
                <Link
                    href="/settings/profile"
                    className="mt-2 flex items-center gap-2 rounded-md p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                    Settings
                </Link>
                <Link href="/logout" method="post" as="button" className="danger mt-2 w-full">
                    <LogOut size={16} />
                    Log out
                </Link>
            </div>
        </>
    );
}
