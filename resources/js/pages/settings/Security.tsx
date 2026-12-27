import { Button } from '../../components/ui/Button';
import { Form } from '@inertiajs/react';
import type { User } from '../../types/user';
import { Field } from '../../components/ui/Field';
import { SettingsLayout } from '../../layouts/SettingsLayout';

export default function Security({ user }: { user: User }) {
    return (
        <SettingsLayout user={user} heading="Update password">
            <p className="mt-1 muted">Choose a long, unique password. Saving it will sign you out on other devices.</p>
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
                            <Button type="submit" disabled={processing}>
                                Save
                            </Button>
                            {recentlySuccessful && <span role="status">Password updated.</span>}
                        </div>
                    </>
                )}
            </Form>
        </SettingsLayout>
    );
}
