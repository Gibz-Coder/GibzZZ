import { usePlatform } from '../components/Logo';
import { Form } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { User } from '../layouts/AppLayout';
import { Field } from '../layouts/AuthLayout';
import { SettingsLayout } from '../layouts/SettingsLayout';

const muted = 'mt-1 text-neutral-600 dark:text-neutral-400';
const button = 'h-10 rounded-lg px-4 font-medium disabled:opacity-50 hover:opacity-90';
const danger = button + ' bg-red-600 text-white';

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
                            <button
                                type="submit"
                                disabled={processing}
                                className={button + ' bg-black text-white dark:bg-white dark:text-black'}
                            >
                                Save
                            </button>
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
            <h3 className="text-lg font-semibold">Delete account</h3>
            <p className={muted}>Permanently delete your account and its data.</p>
            <button className={danger + ' mt-4'} onClick={() => dialog.current?.showModal()}>
                Delete account
            </button>
            <dialog
                ref={dialog}
                aria-labelledby="delete-title"
                className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-inherit shadow-xl backdrop:bg-black/60 dark:bg-neutral-900"
                onClose={(event) => event.currentTarget.querySelector('form')?.reset()}
            >
                <h3 id="delete-title" className="text-lg font-semibold">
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
                                <button type="button" className={button} onClick={() => dialog.current?.close()}>
                                    Cancel
                                </button>
                                <button type="submit" className={danger} disabled={processing}>
                                    Delete account
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </dialog>
        </section>
    );
}
