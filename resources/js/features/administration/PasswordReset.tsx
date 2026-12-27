import { router } from '@inertiajs/react';
import { Button } from '../../components/ui/Button';
import { confirmAction, showErrors } from '../../lib/alerts';
import { Check, X } from 'lucide-react';
import type { Member } from './types';

type Props = { member: Member; busy: boolean; setBusy: (busy: boolean) => void; onReview: () => void };
export function ResetActions({ member, busy, setBusy, onReview }: Props) {
    async function reject() {
        const requested_at = member.reset_requested_at;
        if (
            !requested_at ||
            !(await confirmAction({
                title: 'Reject password reset?',
                message: member.name + ' (' + member.employee_id + ') will keep their current password.',
                action: 'Reject request',
                danger: true,
            }))
        )
            return;
        setBusy(true);
        router.delete('/administration/resets/' + member.id, {
            data: { requested_at },
            preserveScroll: true,
            onError: showErrors,
            onFinish: () => setBusy(false),
        });
    }
    return (
        <div className="reset-actions" role="group" aria-label={'Reset request for ' + member.name}>
            <Button disabled={busy} type="button" variant="secondary" className="approve-reset" onClick={onReview}>
                <Check size={14} aria-hidden="true" />
                Approve reset
            </Button>
            <Button disabled={busy} type="button" variant="secondary" className="reject-reset" onClick={reject}>
                <X size={14} aria-hidden="true" />
                Reject
            </Button>
        </div>
    );
}
