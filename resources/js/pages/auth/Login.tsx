import { Checkbox } from '../../components/ui/Controls';
import { Form, Link } from '@inertiajs/react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Field } from '../../components/ui/Field';
import { Submit } from '../../components/ui/Submit';

export default function Login() {
    return (
        <AuthLayout
            title="Log in"
            heading="Log in to your account"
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
                        <Field
                            name="employee_id"
                            label="Employee ID or Knox ID"
                            autoComplete="username"
                            autoFocus
                            onKeyDown={(event) => {
                                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                                event.preventDefault();
                                event.currentTarget.form?.querySelector<HTMLInputElement>('#password')?.focus();
                            }}
                        />
                        <Field name="password" label="Password" autoComplete="current-password" forgot />
                        <label className="flex items-center gap-2 font-medium">
                            <Checkbox name="remember" value="1" />
                            Remember me
                        </label>
                        <Submit processing={processing}>Log in</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
