import { Modal } from '../../components/ui/Surface';
import { Button } from '../../components/ui/Button';
import { usePlatform } from '../../hooks/usePlatform';
import { Form } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { User } from '../../types/user';
import { Field } from '../../components/ui/Field';
import { SettingsLayout } from '../../layouts/SettingsLayout';

const muted = 'mt-1 muted';

export default function Profile({ user }: { user: User }) {
    const { access } = usePlatform();
    return (
        <SettingsLayout user={user} heading="Profile">
            <ProfileForm user={user} />
            {!access.owner && <DeleteAccount />}
        </SettingsLayout>
    );
}
function ProfileForm({ user }: { user: User }) {
    const [email, setEmail] = useState(user.email ?? '');
    return (
        <>
            <p className={muted}>Update your name and email address</p>
            <Form
                action="/settings/profile"
                method="patch"
                className="my-6 grid gap-6"
                resetOnError={['current_password']}
                options={{ preserveScroll: true }}
            >
                {({ processing, recentlySuccessful }) => (
                    <>
                        <Field name="name" label="Name" autoComplete="name" defaultValue={user.name} autoFocus />
                        <Field
                            name="email"
                            label="Email (optional)"
                            required={false}
                            autoComplete="email"
                            defaultValue={user.email ?? ''}
                            onChange={setEmail}
                        />
                        {email.trim().toLowerCase() !== (user.email ?? '') && (
                            <Field name="current_password" label="Current password" autoComplete="current-password" />
                        )}
                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={processing}>
                                Save
                            </Button>
                            {recentlySuccessful && <span role="status">Profile updated.</span>}
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

function DeleteAccount() {
    const dialog = useRef<HTMLDialogElement>(null);
    return (
        <section className="mt-10 border-t border-neutral-200 pt-6 dark:border-neutral-800">
            <h3 className="section-title">Delete account</h3>
            <p className={muted}>Permanently delete your account and its data.</p>
            <Button variant="danger" className="mt-4" onClick={() => dialog.current?.showModal()}>
                Delete account
            </Button>
            <Modal
                ref={dialog}
                aria-labelledby="delete-title"
                className="p-6"
                onClose={(event) => event.currentTarget.querySelector('form')?.reset()}
            >
                <h3 id="delete-title" className="section-title">
                    Delete your account?
                </h3>
                <p className={muted}>This cannot be undone. Enter your password to confirm.</p>
                <Form
                    method="delete"
                    action="/settings/profile"
                    className="mt-6 grid gap-6"
                    resetOnError
                    options={{ preserveScroll: true }}
                >
                    {({ processing }) => (
                        <>
                            <Field name="password" label="Password" autoComplete="current-password" />
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => dialog.current?.close()}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="danger" disabled={processing}>
                                    Delete account
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </section>
    );
}
