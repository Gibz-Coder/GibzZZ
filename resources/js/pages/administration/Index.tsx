import { Tabs } from '../../components/ui/Tabs';
import { PageHeader, Card } from '../../components/ui/Surface';
import { Alert } from '../../components/ui/Feedback';
import { router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Settings2, Users, ShieldCheck, KeyRound } from 'lucide-react';
import { AppLayout } from '../../layouts/AppLayout';
import { type User } from '../../types/user';
import { usePlatform } from '../../hooks/usePlatform';
import { Directory } from '../../features/administration/Directory';
import { Branding } from '../../features/administration/Branding';
import { RolesPermissions } from '../../features/administration/RolesPermissions';
import type { Role } from '../../features/administration/types';
type Props = { user: User; roles: Role[]; role_counts: Record<string, number> };
export default function Administration({ user, roles, role_counts }: Props) {
    const { access } = usePlatform();
    const { status, errors } = usePage<{ status?: string }>().props;
    const tabs = [
        { label: 'System Settings', icon: Settings2, show: access.branding },
        { label: 'Users', icon: Users, show: access.directory },
        { label: 'Roles & Permissions', icon: ShieldCheck, show: access.owner },
        { label: 'Password Reset', icon: KeyRound, show: access.resets },
    ].filter((tab) => tab.show);
    const [selected, select] = useState(tabs[0]?.label);
    const [message, announce] = useState(true);
    useEffect(() => router.on('start', () => announce(true)), []);
    return (
        <AppLayout title="Administration" user={user}>
            <div className="compact">
                <PageHeader title="Administration" description="Manage platform settings and account access." />
                <Tabs
                    label="Administration"
                    items={tabs}
                    selected={selected}
                    onSelect={(label) => {
                        select(label);
                        announce(false);
                    }}
                />
                {message && status && <Alert tone="success">{status}</Alert>}
                {message &&
                    selected !== 'System Settings' &&
                    !(selected === 'Roles & Permissions' && errors.password) &&
                    Object.keys(errors).length > 0 && <Alert tone="danger">{Object.values(errors)[0]}</Alert>}
                <Card>
                    {selected === 'System Settings' ? (
                        <Branding />
                    ) : selected === 'Roles & Permissions' ? (
                        <RolesPermissions roles={roles} counts={role_counts} />
                    ) : (
                        <Directory key={selected} roles={roles} reset={selected === 'Password Reset'} />
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
