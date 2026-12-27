import type { ComponentProps } from 'react';

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
    return <input {...props} className={'control ' + className} />;
}
export function Select({ className = '', ...props }: ComponentProps<'select'>) {
    return <select {...props} className={'control ' + className} />;
}
export function Checkbox({ className = '', ...props }: Omit<ComponentProps<'input'>, 'type'>) {
    return <input {...props} type="checkbox" className={'checkbox ' + className} />;
}
