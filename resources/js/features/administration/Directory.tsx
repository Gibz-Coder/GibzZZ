import { DataTable } from '../../components/tables/DataTable';
import { Button } from '../../components/ui/Button';
import { RoleSelect, AccountStatus } from './Users';
import { useState } from 'react';
import { usePlatform } from '../../hooks/usePlatform';
import { SearchInput } from '../../components/tables/SearchInput';
import { Pagination } from '../../components/tables/Pagination';
import type { Member, Role } from './types';
import { ResetActions } from './PasswordReset';
import { ResetApproval } from './ResetApproval';
import { useDirectory } from './useDirectory';
export function Directory({ roles, reset }: { roles: Role[]; reset: boolean }) {
    const { access } = usePlatform();
    const [busy, setBusy] = useState(false);
    const { query, setQuery, page, setPage, data, failed, reload } = useDirectory(reset);
    const members = data?.members ?? [];
    const [review, setReview] = useState<Member | null>(null);
    return (
        <>
            {review && <ResetApproval member={review} close={() => setReview(null)} />}
            <div className="panel-head">
                <div>
                    <h2>
                        {reset ? 'Password Reset' : 'Users'}
                        {data && ' · ' + data.total}
                    </h2>
                    <p>
                        {reset
                            ? 'Verify the employee’s identity before approving a request. Rejecting it leaves their password unchanged.'
                            : access.owner
                              ? 'Assign a role to control access.'
                              : 'Registered accounts and role assignments.'}
                    </p>
                </div>
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={reset ? 'Search ID, name or role' : 'Search ID, name, email or role'}
                />
            </div>
            <DataTable label={reset ? 'Password reset requests' : 'Users'}>
                <thead>
                    <tr>
                        <th>Employee ID</th>
                        <th>User</th>
                        <th>{reset ? 'Requested' : 'Email'}</th>
                        <th>Role</th>
                        <th className={reset ? 'w-px text-center' : undefined}>{reset ? 'Actions' : 'Account'}</th>
                    </tr>
                </thead>
                <tbody>
                    {members.map((m) => (
                        <tr key={m.id}>
                            <td>{m.employee_id}</td>
                            <td>
                                <span className="tint mr-2 inline-grid size-7 place-items-center rounded font-semibold">
                                    {m.name.slice(0, 1).toUpperCase()}
                                </span>
                                <strong>{m.name}</strong>
                            </td>
                            <td>
                                {reset && m.reset_requested_at
                                    ? new Date(m.reset_requested_at).toLocaleString()
                                    : (m.email ?? '—')}
                            </td>
                            <td>
                                {!reset && access.owner && m.role !== 'Owner' ? (
                                    <RoleSelect m={m} roles={roles} busy={busy} setBusy={setBusy} />
                                ) : (
                                    <span className="tint rounded px-2 py-1">{m.role}</span>
                                )}
                            </td>
                            <td>
                                {reset ? (
                                    <ResetActions
                                        member={m}
                                        busy={busy}
                                        setBusy={setBusy}
                                        onReview={() => setReview(m)}
                                    />
                                ) : (
                                    <AccountStatus m={m} busy={busy} setBusy={setBusy} />
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </DataTable>
            {data && !members.length && (
                <p className="p-6 text-center">
                    {reset && !query.trim() ? 'No pending reset requests.' : 'No matching accounts.'}
                </p>
            )}
            {failed ? (
                <p role="alert" className="p-4">
                    Unable to load accounts.{' '}
                    <Button variant="secondary" onClick={reload}>
                        Retry
                    </Button>
                </p>
            ) : data ? (
                <Pagination total={data.total} page={page} pages={data.pages} setPage={setPage} />
            ) : (
                <p role="status" className="p-4">
                    Loading accounts…
                </p>
            )}
        </>
    );
}
