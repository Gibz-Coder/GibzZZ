import { Modal } from '../../components/ui/Surface';
import { Checkbox, Input } from '../../components/ui/Controls';
import { Button } from '../../components/ui/Button';
import { Form } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { Field } from '../../components/ui/Field';

type Props = {
    member: { id: number; name: string; employee_id: string; reset_requested_at: string | null };
    reject: boolean;
    close: () => void;
};

export function ResetApproval({ member, reject, close }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [custom, setCustom] = useState(false);
    const [required, setRequired] = useState(true);
    const [minutes, setMinutes] = useState('30');
    useEffect(() => {
        const node = dialog.current!;
        node.showModal();
        return () => node.close();
    }, []);
    return (
        <Modal ref={dialog} aria-labelledby="reset-title" onCancel={close}>
            <Form
                action={'/administration/resets/' + member.id}
                method={reject ? 'delete' : 'post'}
                options={{ preserveScroll: true }}
                onSuccess={close}
                resetOnError={['password', 'password_confirmation']}
                transform={(data) =>
                    reject
                        ? { requested_at: member.reset_requested_at }
                        : {
                              requested_at: member.reset_requested_at,
                              ...data,
                              custom,
                              require_change: required,
                              ...(required ? { minutes: Number(minutes) } : {}),
                          }
                }
            >
                {({ processing, errors }) => (
                    <>
                        <div className="panel-head">
                            <div className="flex items-center gap-2">
                                <KeyRound size={17} />
                                <h2 id="reset-title">{reject ? 'Reject password reset?' : 'Approve password reset'}</h2>
                            </div>
                            <Button
                                variant="secondary"
                                className="icon-button"
                                aria-label="Close"
                                disabled={processing}
                                onClick={close}
                            >
                                <X size={17} />
                            </Button>
                        </div>
                        <div className="grid gap-4 p-5">
                            <div className="tint rounded px-3 py-2">
                                <strong>{member.name}</strong>
                                <div className="text-xs">Employee ID · {member.employee_id}</div>
                            </div>
                            {reject ? (
                                <p>
                                    This removes the request from the queue. The employee can still sign in with their
                                    current password or submit a new request.
                                </p>
                            ) : (
                                <>
                                    <fieldset>
                                        <legend className="mb-2 font-medium">Password</legend>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['Default (employee ID)', 'Custom password'].map((label, i) => (
                                                <label
                                                    key={label}
                                                    className="control flex cursor-pointer items-center gap-2 has-checked:border-[var(--tone)]"
                                                >
                                                    <input
                                                        type="radio"
                                                        name="choice"
                                                        className="accent-[var(--tone)]"
                                                        checked={custom === (i === 1)}
                                                        onChange={() => {
                                                            setCustom(i === 1);
                                                            setRequired(true);
                                                        }}
                                                    />
                                                    {label}
                                                </label>
                                            ))}
                                        </div>
                                    </fieldset>
                                    {custom && (
                                        <>
                                            <Field
                                                name="password"
                                                label="Custom password"
                                                autoComplete="new-password"
                                            />
                                            <Field
                                                name="password_confirmation"
                                                label="Confirm password"
                                                autoComplete="new-password"
                                            />
                                        </>
                                    )}
                                    <div>
                                        <label className="flex items-center gap-2 font-medium">
                                            <Checkbox
                                                checked={required}
                                                disabled={!custom}
                                                onChange={(e) => setRequired(e.target.checked)}
                                            />
                                            Require password change at first login
                                        </label>
                                        {!custom && (
                                            <p className="muted mt-1 text-xs">
                                                An employee ID can only be used temporarily.
                                            </p>
                                        )}
                                    </div>
                                    {required ? (
                                        <div>
                                            <label className="grid gap-1.5 font-medium">
                                                Change deadline (minutes)
                                                <Input
                                                    type="number"
                                                    min={5}
                                                    max={1440}
                                                    required
                                                    value={minutes}
                                                    onChange={(e) => setMinutes(e.target.value)}
                                                />
                                            </label>
                                            <div className="mt-2 flex flex-wrap gap-1.5">
                                                {[
                                                    [15, '15 min'],
                                                    [30, '30 min'],
                                                    [60, '1 hour'],
                                                    [480, '8 hours'],
                                                    [1440, '24 hours'],
                                                ].map(([value, label]) => (
                                                    <Button
                                                        key={value}
                                                        type="button"
                                                        variant="secondary"
                                                        className="aria-pressed:underline"
                                                        aria-pressed={minutes === String(value)}
                                                        onClick={() => setMinutes(String(value))}
                                                    >
                                                        {label}
                                                    </Button>
                                                ))}
                                            </div>
                                            <p className="muted mt-2 text-xs">
                                                5–1,440 minutes from approval. After expiry, a new request is needed.
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="muted">
                                            This password will remain valid until changed. Share it privately with the
                                            employee.
                                        </p>
                                    )}
                                </>
                            )}
                            {Object.entries(errors)
                                .filter(([key]) => key !== 'password' && key !== 'password_confirmation')
                                .map(([key, msg]) => (
                                    <p key={key} role="alert" className="danger-text">
                                        {msg}
                                    </p>
                                ))}
                            {!reject && (
                                <p className="muted text-xs">Approval immediately replaces the current password.</p>
                            )}
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" type="button" onClick={close} disabled={processing}>
                                    Cancel
                                </Button>
                                <Button variant={reject ? 'danger' : 'primary'} type="submit" disabled={processing}>
                                    {reject
                                        ? processing
                                            ? 'Rejecting…'
                                            : 'Reject request'
                                        : processing
                                          ? 'Approving…'
                                          : 'Approve reset'}
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </Form>
        </Modal>
    );
}
