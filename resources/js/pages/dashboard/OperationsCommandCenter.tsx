import { useState } from 'react';
import { Badge } from '../../components/ui/Feedback';
import { CommandCenter, CommandCenterActions, type Panel } from '../../features/command-center/CommandCenter';
import { AppLayout } from '../../layouts/AppLayout';
import type { User } from '../../types/user';
import '../../../css/command-center.css';

export default function OperationsCommandCenter({ user }: { user: User }) {
    const [panel, show] = useState<Panel | null>(null);
    const [expanded, expand] = useState(false);
    const controls = { show, expanded, toggleFullView: () => expand((value) => !value) };
    return (
        <AppLayout
            title="Operations Command Center"
            user={user}
            fullView={expanded}
            header={{ badge: <Badge tone="info">Sample data</Badge>, actions: <CommandCenterActions {...controls} /> }}
        >
            <CommandCenter panel={panel} {...controls} />
        </AppLayout>
    );
}
