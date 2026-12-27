import { confirmAction, showErrors } from '../../lib/alerts';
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
            onChange={async (e) => {
                const role = e.target.value;
                if (
                    await confirmAction({
                        title: 'Change role?',
                        message: 'Assign ' + role + ' to ' + m.name + ' (' + m.employee_id + ')?',
                        action: 'Assign role',
                    })
                ) {
                    setBusy(true);
                    router.put(
                        '/administration/users/' + m.id,
                        { role },
                        { preserveScroll: true, onError: showErrors, onFinish: () => setBusy(false) },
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
                    onClick={async () => {
                        const action = m.pending_approval ? 'Approve' : 'Enable';
                        if (
                            await confirmAction({
                                title: action + ' account?',
                                message: m.name + ' (' + m.employee_id + ')',
                                action,
                            })
                        ) {
                            setBusy(true);
                            router.put(
                                '/administration/users/' + m.id + '/approval',
                                {},
                                {
                                    preserveScroll: true,
                                    onError: showErrors,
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
