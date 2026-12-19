import { Form, Link } from '@inertiajs/react';
import { AuthLayout, Field, Submit } from '../../layouts/AuthLayout';

export default function ResetPassword({ email, token }: { email: string; token: string }) {
    return (
        <AuthLayout
            title="Reset password"
            description="Please enter your new password below"
            footer={
                <>
                    <Link href="/forgot-password" className="auth-link">
                        Request another link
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
                        <input type="hidden" name="token" value={token} />
                        <Field name="email" label="Email address" autoComplete="username" email={email} />
                        <Field name="password" label="Password" autoComplete="new-password" autoFocus />
                        <Field name="password_confirmation" label="Confirm password" autoComplete="new-password" />
                        <Submit processing={processing}>Reset password</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
