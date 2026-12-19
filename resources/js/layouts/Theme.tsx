import { Moon, Sun } from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const Preference = createContext({ value: 'dark', dark: true, select: (_mode: string) => {} });

export function Theme({ children, defaultMode = 'dark' }: { children: ReactNode; defaultMode?: string }) {
    const [value, setValue] = useState(defaultMode);
    const [systemDark, setSystemDark] = useState(false);
    useEffect(() => {
        const system = window.matchMedia('(prefers-color-scheme: dark)');
        const update = () => setSystemDark(system.matches);
        const read = () => setValue(localStorage.getItem('appearance') ?? defaultMode);
        read();
        update();
        system.addEventListener('change', update);
        window.addEventListener('storage', read);
        return () => {
            system.removeEventListener('change', update);
            window.removeEventListener('storage', read);
        };
    }, [defaultMode]);
    const dark = value === 'system' ? systemDark : value === 'dark';
    function select(mode: string) {
        setValue(mode);
        localStorage.setItem('appearance', mode);
    }
    return (
        <Preference value={{ value, dark, select }}>
            <div className={dark ? 'dark' : 'light'}>
                <div className="min-h-dvh bg-white text-sm text-neutral-950 dark:bg-neutral-950 dark:text-white dark:scheme-dark">
                    {children}
                </div>
            </div>
        </Preference>
    );
}

export function ThemeToggle() {
    const { dark, select } = useContext(Preference);
    const next = dark ? 'light' : 'dark';
    const label = 'Switch to ' + next + ' mode';
    const Icon = dark ? Sun : Moon;
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={() => select(next)}
            className="grid size-9 place-items-center rounded-lg text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
            <Icon size={18} aria-hidden="true" />
        </button>
    );
}

export function Appearance() {
    const { value, select } = useContext(Preference);
    return (
        <fieldset className="my-2">
            <legend className="mb-2">Appearance</legend>
            <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                {['light', 'dark', 'system'].map((mode) => (
                    <button
                        key={mode}
                        type="button"
                        aria-pressed={value === mode}
                        className="flex-1 rounded py-1 text-xs capitalize aria-pressed:bg-white aria-pressed:shadow dark:aria-pressed:bg-neutral-600"
                        onClick={() => select(mode)}
                    >
                        {mode}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}
