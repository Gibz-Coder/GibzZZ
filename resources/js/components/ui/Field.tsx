import { Input } from './Controls';
import { formatHireDate } from '../../lib/dateFormat';
import { Link, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState, type KeyboardEventHandler } from 'react';
export function Field({
    name,
    label,
    autoComplete,
    autoFocus,
    forgot,
    email,
    required = true,
    domain,
    feedback,
    defaultValue,
    onChange,
    onKeyDown,
}: {
    name: 'date_hired' | 'employee_id' | 'name' | 'email' | 'password' | 'password_confirmation' | 'current_password';
    label: string;
    autoComplete: string;
    autoFocus?: boolean;
    forgot?: boolean;
    email?: string;
    required?: boolean;
    domain?: string;
    feedback?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
}) {
    const [shown, setShown] = useState(false);
    const [fullEmail, setFullEmail] = useState(false);
    const password = name.includes('password');
    const serverError = usePage().props.errors[name];
    const error = feedback ?? serverError;
    const Icon = shown ? EyeOff : Eye;
    return (
        <div className="grid grid-cols-[1fr_auto] gap-y-2">
            <label className="font-medium leading-[18px]" htmlFor={name}>
                {label}
            </label>
            <div className="relative col-span-2 flex min-w-0">
                <Input
                    id={name}
                    name={name}
                    type={password && !shown ? 'password' : name === 'email' && !domain ? 'email' : 'text'}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    required={required}
                    readOnly={!!email}
                    defaultValue={email ?? defaultValue}
                    onChange={(event) => {
                        if (name === 'date_hired') {
                            formatHireDate(
                                event.currentTarget,
                                (event.nativeEvent as InputEvent).inputType?.startsWith('delete'),
                            );
                        }
                        if (domain) setFullEmail(event.target.value.includes('@'));
                        onChange?.(event.target.value);
                    }}
                    onKeyDown={onKeyDown}
                    maxLength={name === 'employee_id' && autoComplete === 'off' ? 8 : undefined}
                    inputMode={
                        name === 'date_hired' || (name === 'employee_id' && autoComplete === 'off')
                            ? 'numeric'
                            : undefined
                    }
                    pattern={name === 'date_hired' ? '[0-9]{4}-[0-9]{2}-[0-9]{2}' : undefined}
                    placeholder={
                        name === 'date_hired'
                            ? 'YYYY-MM-DD'
                            : domain
                              ? 'Knox ID'
                              : name === 'name'
                                ? 'Full name'
                                : name === 'email'
                                  ? 'email@example.com'
                                  : label
                    }
                    aria-invalid={!!error}
                    aria-describedby={error ? name + '-error' : undefined}
                    className={domain && !fullEmail ? 'with-suffix' : 'field-input'}
                />
                {domain && !fullEmail && <span className="field-suffix">{domain}</span>}
                {password && (
                    <button
                        type="button"
                        className="absolute inset-y-0 right-0 grid w-10 place-items-center text-neutral-500 hover:text-current dark:text-neutral-400"
                        aria-label={(shown ? 'Hide ' : 'Show ') + label.toLowerCase()}
                        onClick={() => setShown(!shown)}
                    >
                        <Icon size={18} />
                    </button>
                )}
            </div>
            {forgot && (
                <Link className="auth-link col-start-2 row-start-1 font-medium leading-[18px]" href="/forgot-password">
                    Forgot your password?
                </Link>
            )}
            {error && (
                <p id={name + '-error'} role="alert" className="col-span-2 danger-text">
                    {error}
                </p>
            )}
        </div>
    );
}
