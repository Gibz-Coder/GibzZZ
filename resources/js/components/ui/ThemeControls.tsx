import { Moon, Sun } from 'lucide-react';
import { usePreference } from '../../providers/ThemeProvider';
import { usePlatform } from '../../hooks/usePlatform';
import { palettes, tones } from '../../lib/brandAssets';
export function ThemeToggle() {
    const { dark, select } = usePreference();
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
    const { value, select } = usePreference();
    return (
        <fieldset className="my-2">
            <legend className="mb-2">Appearance</legend>
            <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                {['light', 'dark', 'system'].map((mode) => (
                    <button
                        key={mode}
                        type="button"
                        aria-pressed={value === mode}
                        className="flex-1 rounded py-1 text-xs capitalize mode-option"
                        onClick={() => select(mode)}
                    >
                        {mode}
                    </button>
                ))}
            </div>
        </fieldset>
    );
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
    const { palette, setPalette } = usePreference();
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
