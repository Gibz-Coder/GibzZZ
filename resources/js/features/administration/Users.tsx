import { Badge } from '../../components/ui/Feedback';
import { Select } from '../../components/ui/Controls';
import { Button } from '../../components/ui/Button';
import { router } from '@inertiajs/react';
import type { Member, Role } from './types';
import { usePlatform } from '../../hooks/usePlatform';
type Props = { m: Member; busy: boolean; setBusy: (value: boolean) => void };
export function RoleSelect({ m, roles, busy, setBusy }: Props & { roles: Role[] }) {
    return (
        <Select
            disabled={busy}
            className="role-select"
            aria-label={'Role for ' + m.name}
            value={m.role}
            onChange={(e) => {
                const role = e.target.value;
                if (window.confirm('Assign ' + role + ' to ' + m.name + '?')) {
                    setBusy(true);
                    router.put(
                        '/administration/users/' + m.id,
                        { role },
                        { preserveScroll: true, onFinish: () => setBusy(false) },
                    );
                }
            }}
        >
            <option>Member</option>
            {roles.map((r) => (
                <option key={r.name}>{r.name}</option>
            ))}
        </Select>
    );
}
export function AccountStatus({ m, busy, setBusy }: Props) {
    const { access } = usePlatform();
    return m.active ? (
        <Badge tone="success">Active</Badge>
    ) : (
        <div className="flex items-center gap-2">
            <Badge tone={m.pending_approval ? 'warning' : 'danger'}>
                {m.pending_approval ? 'Pending approval' : 'Disabled'}
            </Badge>
            {access.owner && (
                <Button
                    disabled={busy}
                    onClick={() => {
                        if (
                            window.confirm(
                                (m.pending_approval ? 'Approve ' : 'Enable ') + m.name + ' (' + m.employee_id + ')?',
                            )
                        ) {
                            setBusy(true);
                            router.put(
                                '/administration/users/' + m.id + '/approval',
                                {},
                                {
                                    preserveScroll: true,
                                    onFinish: () => setBusy(false),
                                },
                            );
                        }
                    }}
                >
                    {m.pending_approval ? 'Approve' : 'Enable'}
                </Button>
            )}
        </div>
    );
}
