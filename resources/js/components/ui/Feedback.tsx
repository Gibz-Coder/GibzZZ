import type { ReactNode } from 'react';

type Props = { tone: 'success' | 'warning' | 'danger' | 'info'; children: ReactNode };
export function Badge({ tone, children }: Props) {
    return (
        <span className="badge" data-tone={tone}>
            {children}
        </span>
    );
}
export function Alert({ tone, children }: Props) {
    return (
        <p className="notice" role={tone === 'danger' ? 'alert' : 'status'} data-tone={tone}>
            {children}
        </p>
    );
}
