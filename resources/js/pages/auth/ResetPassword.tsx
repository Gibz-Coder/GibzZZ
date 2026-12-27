import { Form, Link } from '@inertiajs/react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Field } from '../../components/ui/Field';
import { Submit } from '../../components/ui/Submit';

export default function ResetPassword() {
    return (
        <AuthLayout
            title="Change temporary password"
            description="Confirm your hire date and choose a new password before accessing your account."
            footer={
                <>
                    <Link href="/forgot-password" className="auth-link">
                        Request another reset
                    </Link>
                </>
            }
        >
            <Form
                action="/reset-password"
                method="post"
                className="grid gap-6"
                resetOnError={['password', 'password_confirmation']}
            >
                {({ processing }) => (
                    <>
                        <Field name="date_hired" label="Date hired (YYYY-MM-DD)" autoComplete="off" autoFocus />
                        <Field name="password" label="New password" autoComplete="new-password" />
                        <Field name="password_confirmation" label="Confirm password" autoComplete="new-password" />
                        <Submit processing={processing}>Save new password</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
