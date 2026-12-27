import type { ComponentProps } from 'react';

type Props = ComponentProps<'button'> & {
    variant?: 'primary' | 'secondary' | 'danger';
    size?: 'compact' | 'standard' | 'large';
};

export function Button({ variant = 'primary', size, className = '', type = 'button', ...props }: Props) {
    return <button {...props} type={type} data-size={size} className={variant + ' ' + className} />;
}
