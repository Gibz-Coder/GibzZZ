import { Tabs } from '../../components/ui/Tabs';
import { PageHeader, Card } from '../../components/ui/Surface';
import { useState } from 'react';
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
    const tabs = [
        { label: 'System Settings', icon: Settings2, show: access.branding },
        { label: 'Users', icon: Users, show: access.directory },
        { label: 'Roles & Permissions', icon: ShieldCheck, show: access.owner },
        { label: 'Password Reset', icon: KeyRound, show: access.resets },
    ].filter((tab) => tab.show);
    const [selected, select] = useState(tabs[0]?.label);
    return (
        <AppLayout title="Administration" user={user}>
            <div className="compact">
                <PageHeader title="Administration" description="Manage platform settings and account access." />
                <Tabs label="Administration" items={tabs} selected={selected} onSelect={select} />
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
