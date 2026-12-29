import { Head } from '@inertiajs/react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { usePlatform } from '../hooks/usePlatform';
import { Theme } from '../providers/ThemeProvider';
import { Header, type HeaderExtras } from './partials/Header';
import { Sidebar } from './partials/Sidebar';
import type { User } from '../types/user';
const sidebarKey = 'sidebar-collapsed';

export function AppLayout({
    user,
    children,
    title,
    header,
    fullView = false,
}: {
    user: User;
    children: ReactNode;
    title: string;
    header?: HeaderExtras;
    fullView?: boolean;
}) {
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
                {!fullView && (
                    <aside
                        className={'sticky top-0 hidden h-dvh shrink-0 lg:block ' + (collapsed ? 'w-[72px]' : 'w-64')}
                    >
                        <Sidebar user={user} collapsed={collapsed} toggle={toggleSidebar} />
                    </aside>
                )}
                <dialog
                    ref={drawer}
                    aria-label="Navigation"
                    className="drawer m-0 h-dvh max-h-dvh w-64 text-inherit backdrop:bg-black/50"
                    onClick={(event) => {
                        if (event.target === drawer.current) drawer.current.close();
                    }}
                >
                    <Sidebar user={user} mobile toggle={() => drawer.current?.close()} />
                </dialog>
                <div className="flex min-w-0 flex-1 flex-col">
                    <Header
                        extras={header}
                        title={title}
                        user={user}
                        onOpen={fullView ? undefined : () => drawer.current?.showModal()}
                    />
                    <main className="flex flex-1 flex-col p-4 lg:p-6">{children}</main>
                </div>
            </div>
        </Theme>
    );
}
