import { Head, usePage } from '@inertiajs/react';
import { brandAssets, palettes, tones } from '../lib/brandAssets';
import { BrandAssets } from '../components/branding/Logo';
import type { Brand } from '../types/platform';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const Preference = createContext({
    value: 'dark',
    dark: true,
    palette: '',
    setPalette: (_p: string) => {},
    select: (_mode: string) => {},
});

export function Theme({ children, defaultMode = 'dark' }: { children: ReactNode; defaultMode?: string }) {
    const { brand } = usePage<{ brand?: Brand }>().props;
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
    const current = palette || brand?.palette || 'default';
    const { logo, favicon, banner } = brand
        ? brandAssets(brand, current, dark)
        : { logo: '/mark.svg', favicon: '/favicon.svg', banner: '' };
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
                    <div className="app-shell min-h-dvh dark:scheme-dark">{children}</div>
                </div>
            </BrandAssets>
        </Preference>
    );
}

export function usePreference() {
    return useContext(Preference);
}
