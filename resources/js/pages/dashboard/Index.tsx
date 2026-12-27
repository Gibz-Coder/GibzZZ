import { useState } from 'react';
import { Badge } from '../../components/ui/Feedback';
import { QuickLinks } from '../../features/dashboard/QuickLinks';
import { OperationsCore } from '../../features/dashboard/OperationsCore';
import { AreaPanel, AreaDetails } from '../../features/dashboard/AreaPanel';
import { StatusPanels } from '../../features/dashboard/StatusPanels';
import { areas, type Area } from '../../features/dashboard/operations';
import { AppLayout } from '../../layouts/AppLayout';
import type { User } from '../../types/user';

export default function Dashboard({ user }: { user: User }) {
    const [selected, select] = useState<Area | null>(null);
    return (
        <AppLayout
            title="Dashboard Operational Overview"
            user={user}
            header={{ badge: <Badge tone="info">Sample data</Badge>, actions: <QuickLinks /> }}
        >
            <div className="operations">
                <div className="operations-grid">
                    <OperationsCore select={select} />
                    {areas.map((area) => (
                        <AreaPanel key={area.name} area={area} select={select} />
                    ))}
                    <StatusPanels />
                </div>
                {selected && <AreaDetails area={selected} close={() => select(null)} />}
            </div>
        </AppLayout>
    );
}
