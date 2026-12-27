import { Button } from '../../components/ui/Button';
import { Check, X } from 'lucide-react';
import type { Member } from './types';
export function ResetActions({ member, onReview }: { member: Member; onReview: (reject: boolean) => void }) {
    return (
        <div className="reset-actions" role="group" aria-label={'Reset request for ' + member.name}>
            <Button type="button" variant="secondary" className="approve-reset" onClick={() => onReview(false)}>
                <Check size={14} aria-hidden="true" />
                Approve reset
            </Button>
            <Button type="button" variant="secondary" className="reject-reset" onClick={() => onReview(true)}>
                <X size={14} aria-hidden="true" />
                Reject
            </Button>
        </div>
    );
}
