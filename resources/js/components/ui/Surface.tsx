import type { ComponentProps } from 'react';

export function PageHeader({ title, description }: { title: string; description: string }) {
    return (
        <header className="page-heading">
            <h2>{title}</h2>
            <p className="muted mt-1">{description}</p>
        </header>
    );
}
export function Card({ className = '', ...props }: ComponentProps<'div'>) {
    return <div {...props} className={'panel ' + className} />;
}
export function Modal({ className = '', ...props }: ComponentProps<'dialog'>) {
    return <dialog {...props} className={'panel modal ' + className} />;
}
