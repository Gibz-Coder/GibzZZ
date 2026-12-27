import { Input } from '../ui/Controls';
import { Search } from 'lucide-react';
type Props = { value: string; onChange: (value: string) => void; placeholder: string };
export function SearchInput({ value, onChange, placeholder }: Props) {
    return (
        <label className="relative w-full sm:w-64">
            <Search size={14} className="absolute top-2.5 left-3 opacity-60" />
            <Input
                type="search"
                aria-label={placeholder}
                className="pl-9!"
                maxLength={100}
                placeholder={placeholder}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    );
}
