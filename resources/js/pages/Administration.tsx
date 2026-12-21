import { router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Settings2, Users, ShieldCheck, KeyRound, Search, Mail, Check, Minus } from 'lucide-react';
import { AppLayout, type User } from '../layouts/AppLayout';
import { usePlatform } from '../components/Logo';
import { Branding } from '../administration/Branding';

type Member = User & { id: number; role: string; active: boolean; pending_approval: boolean };
type Role = { name: string; branding: boolean; directory: boolean; resets: boolean };
type Props = { user: User; members: Member[]; roles: Role[] };
const permissions = [
    ['branding', 'System settings'],
    ['directory', 'View users'],
    ['resets', 'Send resets'],
] as const;
const empty = { name: '', branding: false, directory: false, resets: false };

export default function Administration({ user, members, roles }: Props) {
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
            <div className="admin">
                <h2 className="text-xl font-semibold tracking-tight">Administration</h2>
                <p className="muted mt-1">Manage platform settings and account access.</p>
                <nav aria-label="Administration" className="tabs">
                    {tabs.map(({ label, icon: Icon }) => (
                        <button
                            key={label}
                            aria-pressed={selected === label}
                            onClick={() => {
                                select(label);
                                announce(false);
                            }}
                        >
                            <Icon size={15} />
                            {label}
                        </button>
                    ))}
                </nav>
                {message && status && (
                    <p className="tint mb-3 rounded p-3" role="status">
                        {status}
                    </p>
                )}
                {message && selected !== 'System Settings' && Object.keys(errors).length > 0 && (
                    <p role="alert" className="mb-3 text-red-500">
                        {Object.values(errors)[0]}
                    </p>
                )}
                <div className="panel">
                    {selected === 'System Settings' ? (
                        <Branding />
                    ) : selected === 'Roles & Permissions' ? (
                        <Roles roles={roles} />
                    ) : (
                        <Directory
                            key={selected}
                            members={members}
                            roles={roles}
                            reset={selected === 'Password Reset'}
                        />
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function Directory({ members, roles, reset }: { members: Member[]; roles: Role[]; reset: boolean }) {
    const { access } = usePlatform();
    const [query, search] = useState('');
    const [page, setPage] = useState(0);
    const [busy, setBusy] = useState(false);
    const filtered = members.filter((m) =>
        (m.employee_id + ' ' + m.name + ' ' + (m.email ?? '') + ' ' + m.role)
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
    );
    const pages = Math.max(1, Math.ceil(filtered.length / 12));
    const current = Math.min(page, pages - 1);
    function send(member: Member) {
        if (!window.confirm('Send a password reset link to ' + member.email + '?')) return;
        setBusy(true);
        router.post(
            '/administration/resets/' + member.id,
            {},
            { preserveScroll: true, onFinish: () => setBusy(false) },
        );
    }
    return (
        <>
            <div className="panel-head">
                <div>
                    <h2>
                        {reset ? 'Password Reset' : 'Users'} · {members.length}
                    </h2>
                    <p>
                        {reset
                            ? 'Send a reset link to the registered email address.'
                            : access.owner
                              ? 'Assign a role to control access.'
                              : 'Registered accounts and role assignments.'}
                    </p>
                </div>
                <label className="relative">
                    <Search size={14} className="absolute top-2.5 left-3 opacity-60" />
                    <input
                        type="search"
                        aria-label="Search users"
                        className="control pl-9!"
                        placeholder="Search ID, name, email or role"
                        value={query}
                        onChange={(e) => {
                            search(e.target.value);
                            setPage(0);
                        }}
                    />
                </label>
            </div>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Employee ID</th>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>{reset ? 'Action' : 'Account'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.slice(current * 12, current * 12 + 12).map((m) => (
                            <tr key={m.id}>
                                <td>{m.employee_id}</td>
                                <td>
                                    <span className="tint mr-2 inline-grid size-7 place-items-center rounded font-semibold">
                                        {m.name.slice(0, 1).toUpperCase()}
                                    </span>
                                    <strong>{m.name}</strong>
                                </td>
                                <td>{m.email ?? '—'}</td>
                                <td>
                                    {!reset && access.owner && m.role !== 'Owner' ? (
                                        <select
                                            disabled={busy}
                                            className="control"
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
                                        </select>
                                    ) : (
                                        <span className="tint rounded px-2 py-1">{m.role}</span>
                                    )}
                                </td>
                                <td>
                                    {reset ? (
                                        <button
                                            disabled={busy || !m.email}
                                            className="secondary"
                                            onClick={() => send(m)}
                                        >
                                            <Mail size={13} />
                                            Send reset link
                                        </button>
                                    ) : m.active ? (
                                        <span className="text-emerald-600 dark:text-emerald-400">Active</span>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={
                                                    m.pending_approval
                                                        ? 'text-amber-700 dark:text-amber-400'
                                                        : 'text-red-700 dark:text-red-400'
                                                }
                                            >
                                                {m.pending_approval ? 'Pending approval' : 'Disabled'}
                                            </span>
                                            {access.owner && (
                                                <button
                                                    className="primary"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        if (
                                                            window.confirm(
                                                                (m.pending_approval ? 'Approve ' : 'Enable ') +
                                                                    m.name +
                                                                    ' (' +
                                                                    m.employee_id +
                                                                    ')?',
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
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {!filtered.length && <p className="p-6 text-center">No matching accounts.</p>}
            <footer className="flex items-center gap-2 p-3 text-xs">
                <span className="mr-auto">
                    {filtered.length} results · Page {current + 1} of {pages}
                </span>
                <button className="secondary" disabled={!current} onClick={() => setPage(current - 1)}>
                    Previous
                </button>
                <button className="secondary" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>
                    Next
                </button>
            </footer>
        </>
    );
}

function Roles({ roles }: { roles: Role[] }) {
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
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Role</th>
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
                                {permissions.map(([key]) => (
                                    <td key={key}>
                                        {r[key] ? (
                                            <Check className="text-emerald-500" aria-label="Allowed" size={16} />
                                        ) : (
                                            <Minus className="muted" aria-label="Denied" size={16} />
                                        )}
                                    </td>
                                ))}
                                <td>
                                    {i < 2 ? (
                                        <span className="muted">Built-in</span>
                                    ) : (
                                        <button className="secondary" onClick={() => start(r)}>
                                            Edit
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <form
                className="p-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    setBusy(true);
                    router.post(
                        '/administration/roles',
                        {
                            editing: existing,
                            name: role.name,
                            branding: role.branding,
                            directory: role.directory,
                            resets: role.resets,
                        },
                        { preserveScroll: true, onSuccess: () => start(empty), onFinish: () => setBusy(false) },
                    );
                }}
            >
                <h3 className="mb-3 font-semibold">{existing ? 'Edit permissions' : 'New role'}</h3>
                <div className="flex flex-wrap items-center gap-4">
                    <input
                        required
                        maxLength={32}
                        aria-label="Role name"
                        placeholder="Role name"
                        className="control max-w-52"
                        readOnly={existing}
                        value={role.name}
                        onChange={(e) => edit({ ...role, name: e.target.value })}
                    />
                    {permissions.map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={role[key]}
                                onChange={(e) => edit({ ...role, [key]: e.target.checked })}
                            />
                            {label}
                        </label>
                    ))}
                    <button className="primary" disabled={busy}>
                        {existing ? 'Save changes' : 'Create role'}
                    </button>
                    {existing && (
                        <button type="button" className="secondary" onClick={() => start(empty)}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </>
    );
}
