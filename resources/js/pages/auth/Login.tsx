import { Form, Link } from '@inertiajs/react';
import { AuthLayout, Field, Submit } from '../../layouts/AuthLayout';

export default function Login() {
    return (
        <AuthLayout
            title="Log in"
            heading="Log in to your account"
            description="Enter your email and password below to log in"
            footer={
                <>
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="auth-link">
                        Sign up
                    </Link>
                </>
            }
        >
            <Form action="/login" method="post" className="grid gap-6" resetOnError={['password']}>
                {({ processing }) => (
                    <>
                        <Field name="email" label="Email address" autoComplete="username" autoFocus />
                        <Field name="password" label="Password" autoComplete="current-password" forgot />
                        <label className="flex items-center gap-2 font-medium">
                            <input
                                type="checkbox"
                                name="remember"
                                value="1"
                                className="size-[18px] accent-neutral-500"
                            />
                            Remember me
                        </label>
                        <Submit processing={processing}>Log in</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
