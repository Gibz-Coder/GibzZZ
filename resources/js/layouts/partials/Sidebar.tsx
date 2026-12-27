import { Link, usePage } from '@inertiajs/react';
import { ShieldCheck, House, PanelLeft, X } from 'lucide-react';
import { Logo } from '../../components/branding/Logo';
import { Wordmark } from '../../components/branding/Wordmark';
import { usePlatform } from '../../hooks/usePlatform';
import { UserMenu } from './UserMenu';
import type { User } from '../../types/user';
export function Sidebar({
    user,
    collapsed = false,
    toggle,
    mobile = false,
}: {
    user: User;
    collapsed?: boolean;
    toggle: () => void;
    mobile?: boolean;
}) {
    const { admin } = usePlatform();
    const active = usePage().component === 'administration/Index';
    const dashboard = usePage().component === 'dashboard/Index';
    const Toggle = mobile ? X : PanelLeft;
    const item = 'flex h-8 items-center gap-3 rounded-lg px-3 hover:bg-neutral-200 dark:hover:bg-neutral-800';
    return (
        <div className="platform-sidebar group/sidebar flex h-full flex-col gap-5 border-r p-4 font-medium">
            <div className="flex items-center gap-2 p-1">
                {!collapsed && (
                    <Link href="/" className="ml-1 flex min-w-0 items-center gap-2">
                        <span className="grid size-8 place-items-center shrink-0 rounded-md">
                            <Logo className="size-8" />
                        </span>
                        <span className="text-[15px] leading-tight line-clamp-2">
                            <Wordmark />
                        </span>
                    </Link>
                )}
                <button
                    aria-label={mobile ? 'Close sidebar' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    aria-expanded={!collapsed}
                    onClick={toggle}
                    className="relative ml-auto grid size-8 shrink-0 place-items-center rounded-md text-neutral-500 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                    {collapsed && (
                        <span className="absolute inset-0 grid place-items-center rounded-md group-hover/sidebar:invisible group-has-focus-visible/sidebar:invisible">
                            <Logo className="size-8" />
                        </span>
                    )}
                    <Toggle
                        size={18}
                        className={
                            collapsed
                                ? 'invisible group-hover/sidebar:visible group-has-focus-visible/sidebar:visible'
                                : undefined
                        }
                    />
                </button>
            </div>
            <nav className="grow">
                {!collapsed && (
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--muted)]">
                        Platform
                    </p>
                )}
                <Link
                    href="/dashboard"
                    aria-current={dashboard ? 'page' : undefined}
                    title="Dashboard"
                    className={item}
                >
                    <House size={16} />
                    {!collapsed && 'Dashboard'}
                </Link>
            </nav>
            {admin && (
                <nav>
                    <Link
                        href="/administration"
                        title="Administration"
                        aria-current={active ? 'page' : undefined}
                        className={item}
                    >
                        <ShieldCheck className="shrink-0" size={16} />
                        {!collapsed && 'Administration'}
                    </Link>
                </nav>
            )}
            {!mobile && <UserMenu user={user} compact={collapsed} />}
        </div>
    );
}
