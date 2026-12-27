import { Input } from '../../components/ui/Controls';
import { useEmployeeLookup } from '../../features/auth/useEmployeeLookup';
import { Form, Link } from '@inertiajs/react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Field } from '../../components/ui/Field';
import { Submit } from '../../components/ui/Submit';

export default function ForgotPassword() {
    const { name, message: feedback, changeId } = useEmployeeLookup('forgot-password');
    return (
        <AuthLayout
            title="Forgot password"
            description="Verify your hire date to request an administrator-approved reset."
            footer={
                <Link href="/login" className="auth-link">
                    Return to log in
                </Link>
            }
        >
            <Form action="/forgot-password" method="post" className="grid gap-5" resetOnError={['date_hired']}>
                {({ processing }) => (
                    <>
                        <Field
                            name="employee_id"
                            label="Employee ID"
                            autoComplete="off"
                            autoFocus
                            feedback={feedback || undefined}
                            onChange={changeId}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    document.getElementById('date_hired')?.focus();
                                }
                            }}
                        />
                        <label className="grid gap-2 font-medium">
                            Employee name
                            <Input
                                readOnly
                                tabIndex={-1}
                                className="font-normal"
                                value={name}
                                placeholder="From your account"
                            />
                        </label>
                        <Field name="date_hired" label="Date hired (YYYY-MM-DD)" autoComplete="off" />
                        <Submit processing={processing || !name}>Request password reset</Submit>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
