import { Form } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { AppLayout, type User } from '../layouts/AppLayout';
import { Field } from '../layouts/AuthLayout';
import { Appearance } from '../layouts/Theme';

const muted = 'mt-1 text-neutral-600 dark:text-neutral-400';
const button = 'h-10 rounded-lg px-4 font-medium disabled:opacity-50 hover:opacity-90';
const danger = button + ' bg-red-600 text-white';

export default function Profile({ user }: { user: User }) {
    const [section, setSection] = useState('Profile');
    return (
        <AppLayout user={user} title="Settings">
            <header className="mb-6 border-b border-neutral-200 pb-6 dark:border-neutral-800">
                <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
                <p className={muted}>Manage your profile and account settings</p>
            </header>
            <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
                <nav aria-label="Settings" className="flex gap-1 lg:w-56 lg:flex-col">
                    {['Profile', 'Appearance'].map((item) => (
                        <button
                            key={item}
                            aria-pressed={section === item}
                            onClick={() => setSection(item)}
                            className="rounded-lg px-3 py-2 text-left font-medium hover:bg-neutral-100 aria-pressed:bg-neutral-100 dark:hover:bg-neutral-800 dark:aria-pressed:bg-neutral-800"
                        >
                            {item}
                        </button>
                    ))}
                </nav>
                <section className="w-full max-w-xl">
                    <h2 className="text-xl font-semibold">{section}</h2>
                    {section === 'Profile' ? (
                        <>
                            <ProfileForm user={user} />
                            <DeleteAccount />
                        </>
                    ) : (
                        <div className="max-w-xs">
                            <p className={muted}>Choose a theme for this browser.</p>
                            <Appearance />
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}

function ProfileForm({ user }: { user: User }) {
    const [email, setEmail] = useState(user.email);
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
                            label="Email"
                            autoComplete="email"
                            defaultValue={user.email}
                            onChange={setEmail}
                        />
                        {email.trim().toLowerCase() !== user.email && (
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
