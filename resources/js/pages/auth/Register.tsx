import { useEffect, useState, type KeyboardEvent } from 'react';
import { Form, Link } from '@inertiajs/react';
import { AuthLayout, Field, Submit } from '../../layouts/AuthLayout';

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
    const [id, setId] = useState('');
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');
    useEffect(() => {
        if (!/^[0-9]{8}$/.test(id)) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch('/register/employees/' + id, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error();
                const employee = await response.json();
                if (!controller.signal.aborted) {
                    if (employee.status === 'registered') {
                        setMessage('This employee ID is already registered.');
                    } else if (employee.status === 'available') {
                        setName(employee.employee_name);
                    } else {
                        setMessage('This employee ID is unavailable. Contact the program administrator.');
                    }
                }
            } catch {
                if (!controller.signal.aborted) setMessage('Lookup unavailable. Check the ID or try again shortly.');
            }
        }, 250);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [id]);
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
                            onChange={(value) => {
                                if (value.trim() === id) return;
                                setId(value.trim());
                                setName('');
                                setMessage(value.length === 8 && /[^0-9]/.test(value) ? 'Use eight digits.' : '');
                            }}
                        />
                        <div>
                            <label className="mb-2 block font-medium" htmlFor="directory-name">
                                Employee name
                            </label>
                            <input
                                id="directory-name"
                                className="control h-10 bg-neutral-100 dark:bg-neutral-800"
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
