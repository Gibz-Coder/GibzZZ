import { Head } from '@inertiajs/react';
import { brandAssets, palettes, tones } from '../components/brandAssets';
import { BrandAssets, usePlatform } from '../components/Logo';
import { Moon, Sun } from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const Preference = createContext({
    value: 'dark',
    dark: true,
    palette: '',
    setPalette: (_p: string) => {},
    select: (_mode: string) => {},
});

export function Theme({ children, defaultMode = 'dark' }: { children: ReactNode; defaultMode?: string }) {
    const { brand } = usePlatform();
    const [palette, setPalette] = useState('');

    const [value, setValue] = useState(defaultMode);
    const [systemDark, setSystemDark] = useState(false);
    useEffect(() => {
        const system = window.matchMedia('(prefers-color-scheme: dark)');
        const update = () => setSystemDark(system.matches);
        const read = () => {
            setValue(localStorage.getItem('appearance') ?? defaultMode);
            const saved = localStorage.getItem('color-theme') ?? '';
            setPalette(palettes.includes(saved) ? saved : '');
        };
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
    const current = palette || brand.palette;
    const { logo, favicon, banner } = brandAssets(brand, current, dark);
    function change(color: string) {
        setPalette(color);
        if (color) localStorage.setItem('color-theme', color);
        else localStorage.removeItem('color-theme');
    }
    function select(mode: string) {
        setValue(mode);
        localStorage.setItem('appearance', mode);
    }
    return (
        <Preference value={{ value, dark, select, palette, setPalette: change }}>
            <BrandAssets value={{ logo, banner }}>
                <Head>
                    <link rel="icon" href={favicon} />
                </Head>
                <div data-palette={current} style={tones(current)} className={dark ? 'dark' : 'light'}>
                    <div className="min-h-dvh bg-white text-sm text-neutral-950 dark:bg-neutral-950 dark:text-white dark:scheme-dark">
                        {children}
                    </div>
                </div>
            </BrandAssets>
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
            className="theme-toggle grid size-9 shrink-0 place-items-center rounded-lg"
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

export function usePreference() {
    return useContext(Preference);
}

export function Colors({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    return (
        <div className="flex flex-wrap gap-2">
            {palettes.map((p) => (
                <button
                    type="button"
                    key={p}
                    aria-pressed={p === value}
                    data-palette={p}
                    style={tones(p)}
                    className="swatch"
                    onClick={() => onChange(p)}
                >
                    <span />
                    {p}
                </button>
            ))}
        </div>
    );
}

export function PersonalColors() {
    const { palette, setPalette } = useContext(Preference);
    const { brand } = usePlatform();
    return (
        <section className="mt-6">
            <h3 className="mb-2 font-semibold">Color theme</h3>
            <Colors value={palette || brand.palette} onChange={setPalette} />
            <button className="mt-3 text-xs underline" onClick={() => setPalette('')}>
                {palette ? 'Use platform default' : 'Using platform default'} ({brand.palette})
            </button>
        </section>
    );
}
