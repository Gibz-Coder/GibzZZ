import { Form, Link } from '@inertiajs/react';
import { AuthLayout, Field, Submit } from '../../layouts/AuthLayout';

export default function ForgotPassword() {
    return (
        <AuthLayout
            title="Forgot password"
            description="Enter your email to receive a password reset link"
            footer={
                <>
                    Or, return to{' '}
                    <Link href="/login" className="auth-link">
                        log in
                    </Link>
                </>
            }
        >
            <Form action="/forgot-password" method="post" className="grid gap-6">
                {({ processing }) => (
                    <>
                        <Field name="email" label="Email address" autoComplete="username" autoFocus />

                        <Submit processing={processing}>Email password reset link</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
