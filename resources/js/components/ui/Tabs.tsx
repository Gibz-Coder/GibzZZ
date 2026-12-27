import type { ComponentType } from 'react';

type Props = {
    label: string;
    items: { label: string; icon: ComponentType<{ size: number }> }[];
    selected: string | undefined;
    onSelect: (name: string) => void;
};
export function Tabs({ label, items, selected, onSelect }: Props) {
    return (
        <nav aria-label={label} className="tabs">
            {items.map(({ label: name, icon: Icon }) => (
                <button key={name} type="button" aria-pressed={selected === name} onClick={() => onSelect(name)}>
                    <Icon size={15} />
                    {name}
                </button>
            ))}
        </nav>
    );
}
