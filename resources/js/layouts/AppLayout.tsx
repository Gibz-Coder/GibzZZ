import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronsUpDown, ShieldCheck, House, LogOut, Menu, PanelLeft, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Logo, Wordmark, usePlatform } from '../components/Logo';
import { Theme, ThemeToggle } from './Theme';

export type User = { name: string; employee_id: string; email: string | null };

function Account({ user, compact = false }: { user: User; compact?: boolean }) {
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
                className="fixed inset-auto top-12 right-3 w-60 rounded-xl border border-neutral-200 bg-white p-3 text-sm text-neutral-950 shadow-lg lg:top-auto lg:right-auto lg:bottom-16 lg:left-3 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            >
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-neutral-500 dark:text-neutral-400">{user.email ?? user.employee_id}</p>
                <Link
                    href="/settings/profile"
                    className="mt-2 flex items-center gap-2 rounded-md p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                    Settings
                </Link>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-red-600 p-2 font-medium text-white hover:bg-red-700 active:bg-red-800"
                >
                    <LogOut size={16} />
                    Log out
                </Link>
            </div>
        </>
    );
}

function Sidebar({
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
    const active = usePage().component === 'Administration';
    const dashboard = usePage().component === 'Dashboard';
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
            {!mobile && <Account user={user} compact={collapsed} />}
        </div>
    );
}

const sidebarKey = 'sidebar-collapsed';

export function AppLayout({ user, children, title }: { user: User; children: ReactNode; title: string }) {
    const { brand } = usePlatform();
    const [collapsed, setCollapsed] = useState(false);
    const drawer = useRef<HTMLDialogElement>(null);

    useLayoutEffect(() => {
        setCollapsed(localStorage.getItem(sidebarKey) === 'true');
    }, []);

    function toggleSidebar() {
        setCollapsed(!collapsed);
        localStorage.setItem(sidebarKey, String(!collapsed));
    }

    return (
        <Theme>
            <Head title={title + ' - ' + brand.name} />
            <div className="flex min-h-dvh">
                <aside className={'sticky top-0 hidden h-dvh shrink-0 lg:block ' + (collapsed ? 'w-[72px]' : 'w-64')}>
                    <Sidebar user={user} collapsed={collapsed} toggle={toggleSidebar} />
                </aside>
                <dialog
                    ref={drawer}
                    aria-label="Navigation"
                    className="m-0 h-dvh max-h-dvh w-64 text-inherit backdrop:bg-black/50"
                    onClick={(event) => {
                        if (event.target === drawer.current) drawer.current.close();
                    }}
                >
                    <Sidebar user={user} mobile toggle={() => drawer.current?.close()} />
                </dialog>
                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="platform-header flex h-12 items-center gap-3 px-4 lg:px-6">
                        <button
                            className="lg:hidden"
                            onClick={() => drawer.current?.showModal()}
                            aria-label="Open sidebar"
                        >
                            <Menu size={20} />
                        </button>
                        <h1 className="grow font-semibold">{title}</h1>
                        <div className="lg:hidden">
                            <Account user={user} compact />
                        </div>
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="h-5 w-px bg-[var(--divider)]" />
                            <ThemeToggle />
                        </div>
                    </header>
                    <main className="flex flex-1 flex-col p-4 lg:p-6">{children}</main>
                </div>
            </div>
        </Theme>
    );
}
