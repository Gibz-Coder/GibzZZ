import { Input } from '../../components/ui/Controls';
import type { KeyboardEvent } from 'react';
import { useEmployeeLookup } from '../../features/auth/useEmployeeLookup';
import { Form, Link } from '@inertiajs/react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Field } from '../../components/ui/Field';
import { Submit } from '../../components/ui/Submit';

const domain = '@samsung.com';

function advanceTo(selector: string, skipToggle = false) {
    return (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
        const tab = event.key === 'Tab' && skipToggle;
        if (!tab && (event.key !== 'Enter' || selector === 'button[type=submit]')) return;
        const next = event.currentTarget.form?.querySelector<HTMLElement>(selector);
        if (next && !next.matches(':disabled')) {
            event.preventDefault();
            next.focus();
        }
    };
}

export default function Register() {
    const { id, name, message, changeId } = useEmployeeLookup('register');
    return (
        <AuthLayout
            title="Register"
            heading="Create an account"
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
                className="grid gap-4"
                transform={(data) => {
                    const email = String(data.email ?? '').trim();
                    return { ...data, email: email && !email.includes('@') ? email + domain : email };
                }}
                resetOnError={['password', 'password_confirmation']}
            >
                {({ processing }) => (
                    <>
                        <Field
                            name="employee_id"
                            label="Employee ID"
                            autoComplete="off"
                            autoFocus
                            feedback={message || undefined}
                            onKeyDown={advanceTo('#email')}
                            onChange={changeId}
                        />
                        <div>
                            <label className="mb-2 block font-medium" htmlFor="directory-name">
                                Employee name
                            </label>
                            <Input
                                id="directory-name"
                                tabIndex={-1}
                                readOnly
                                value={name}
                                placeholder="From company directory"
                            />
                            <p aria-live="polite" className="mt-1 text-xs">
                                {message || (id.length === 8 && !name ? 'Looking up employee…' : '')}
                            </p>
                        </div>
                        <Field
                            name="email"
                            label="Knox Email (optional)"
                            domain={domain}
                            autoComplete="email"
                            required={false}
                            onKeyDown={advanceTo('#password')}
                        />
                        <Field
                            name="password"
                            label="Password"
                            autoComplete="new-password"
                            onKeyDown={advanceTo('#password_confirmation', true)}
                        />
                        <Field
                            name="password_confirmation"
                            label="Confirm password"
                            autoComplete="new-password"
                            onKeyDown={advanceTo('button[type=submit]', true)}
                        />
                        <Submit processing={processing || !name}>Create account</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
