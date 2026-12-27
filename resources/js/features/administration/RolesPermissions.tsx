import { showErrors } from '../../lib/alerts';
import { Field } from '../../components/ui/Field';
import { DataTable } from '../../components/tables/DataTable';
import { Checkbox, Input } from '../../components/ui/Controls';
import { Button } from '../../components/ui/Button';
import type { Role } from './types';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Check, Minus } from 'lucide-react';
const permissions = [
    ['branding', 'System settings'],
    ['directory', 'View users'],
    ['resets', 'Review resets'],
] as const;
const empty = { name: '', branding: false, directory: false, resets: false };

export function RolesPermissions({ roles, counts }: { roles: Role[]; counts: Record<string, number> }) {
    const [role, edit] = useState<Role>(empty);
    const [existing, setExisting] = useState(false);
    const [busy, setBusy] = useState(false);
    function start(r: Role) {
        edit(r);
        setExisting(!!r.name);
    }
    const all = [
        { name: 'Owner', branding: true, directory: true, resets: true },
        { ...empty, name: 'Member' },
        ...roles,
    ];
    return (
        <>
            <div className="panel-head">
                <div>
                    <h2>Roles & Permissions</h2>
                    <p>
                        Only the owner can assign roles and edit permissions. All accounts have dashboard and personal
                        settings access.
                    </p>
                </div>
            </div>
            <DataTable label="Roles and permissions">
                <thead>
                    <tr>
                        <th>Role</th>
                        <th>Accounts</th>
                        {permissions.map(([key, label]) => (
                            <th key={key}>{label}</th>
                        ))}
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {all.map((r, i) => (
                        <tr key={r.name}>
                            <td>
                                <strong>{r.name}</strong>
                            </td>
                            <td>{counts[r.name] ?? 0}</td>
                            {permissions.map(([key]) => (
                                <td key={key}>
                                    {r[key] ? (
                                        <Check className="success-text" aria-label="Allowed" size={16} />
                                    ) : (
                                        <Minus className="muted" aria-label="Denied" size={16} />
                                    )}
                                </td>
                            ))}
                            <td>
                                {i < 2 ? (
                                    <span className="muted">Built-in</span>
                                ) : (
                                    <Button variant="secondary" onClick={() => start(r)}>
                                        Edit
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </DataTable>
            <form
                className="p-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (busy) return;
                    const form = e.currentTarget;
                    const field = form.elements.namedItem('password');
                    if (!(field instanceof HTMLInputElement)) return;
                    const password = field.value;
                    setBusy(true);
                    router.post(
                        '/administration/roles',
                        {
                            password,
                            editing: existing,
                            name: role.name,
                            branding: role.branding,
                            directory: role.directory,
                            resets: role.resets,
                        },
                        {
                            preserveScroll: true,
                            onSuccess: () => start(empty),
                            onError: ({ password: _password, ...errors }) => {
                                if (Object.keys(errors).length) showErrors(errors);
                            },
                            onFinish: () => {
                                field.value = '';
                                setBusy(false);
                            },
                        },
                    );
                }}
            >
                <h3 className="mb-3 font-semibold">{existing ? 'Edit permissions' : 'New role'}</h3>
                <div className="flex flex-wrap items-center gap-4">
                    <Input
                        required
                        maxLength={32}
                        aria-label="Role name"
                        placeholder="Role name"
                        className="max-w-52"
                        readOnly={existing}
                        value={role.name}
                        onChange={(e) => edit({ ...role, name: e.target.value })}
                    />
                    {permissions.map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2">
                            <Checkbox
                                checked={role[key]}
                                onChange={(e) => edit({ ...role, [key]: e.target.checked })}
                            />
                            {label}
                        </label>
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-3">
                    <div key={existing ? role.name : 'create'} className="w-full max-w-xs">
                        <Field name="password" label="Confirm your password" autoComplete="current-password" />
                    </div>
                    <Button type="submit" disabled={busy}>
                        {existing ? 'Save changes' : 'Create role'}
                    </Button>
                    {existing && (
                        <Button type="button" variant="secondary" onClick={() => start(empty)}>
                            Cancel
                        </Button>
                    )}
                </div>
            </form>
        </>
    );
}
