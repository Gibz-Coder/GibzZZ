import { Form, Link } from '@inertiajs/react';
import { AuthLayout, Field, Submit } from '../../layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout
            title="Register"
            heading="Create an account"
            description="Enter your details below to create your account"
            footer={
                <>
                    Already have an account?{' '}
                    <Link href="/login" className="auth-link">
                        Log in
                    </Link>
                </>
            }
        >
            <Form
                action="/register"
                method="post"
                className="grid gap-6"
                resetOnError={['password', 'password_confirmation']}
            >
                {({ processing }) => (
                    <>
                        <Field name="name" label="Name" autoComplete="name" autoFocus />

                        <Field name="email" label="Email address" autoComplete="email" />
                        <Field name="password" label="Password" autoComplete="new-password" />
                        <Field name="password_confirmation" label="Confirm password" autoComplete="new-password" />
                        <Submit processing={processing}>Create account</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
