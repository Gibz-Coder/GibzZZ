import { Form } from '@inertiajs/react';
import type { User } from '../layouts/AppLayout';
import { Field } from '../layouts/AuthLayout';
import { SettingsLayout } from '../layouts/SettingsLayout';

export default function Security({ user }: { user: User }) {
    return (
        <SettingsLayout user={user} heading="Update password">
            <p className="mt-1 text-neutral-600 dark:text-neutral-400">
                Choose a long, unique password. Saving it will sign you out on other devices.
            </p>
            <Form
                action="/settings/security"
                method="put"
                className="mt-6 grid gap-6"
                resetOnSuccess
                resetOnError
                options={{ preserveScroll: true }}
            >
                {({ processing, recentlySuccessful }) => (
                    <>
                        <input
                            type="hidden"
                            name="username"
                            autoComplete="username"
                            value={user.email ?? user.employee_id}
                        />
                        <Field name="current_password" label="Current password" autoComplete="current-password" />
                        <Field name="password" label="New password" autoComplete="new-password" />
                        <Field name="password_confirmation" label="Confirm password" autoComplete="new-password" />
                        <div className="flex items-center gap-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="h-10 rounded-lg bg-black px-4 font-medium text-white hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-black"
                            >
                                Save
                            </button>
                            {recentlySuccessful && <span role="status">Password updated.</span>}
                        </div>
                    </>
                )}
            </Form>
        </SettingsLayout>
    );
}
