import { Input } from '../../components/ui/Controls';
import { Button } from '../../components/ui/Button';
import { useForm } from '@inertiajs/react';
import { ImagePlus, Moon, RotateCcw, Sun } from 'lucide-react';
import { useState } from 'react';
import { usePlatform } from '../../hooks/usePlatform';
import { Wordmark } from '../../components/branding/Wordmark';
import { brandAssets, tones } from '../../lib/brandAssets';
import { usePreference } from '../../providers/ThemeProvider';
import { Colors } from '../../components/ui/ThemeControls';

async function encode(file: File, logo: boolean) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)
        throw new Error('Choose a PNG, JPEG or WebP up to 10 MB.');
    const image = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1, (logo ? 256 : 1800) / image.width, (logo ? 256 : 750) / image.height);
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    for (const quality of [0.9, 0.76, 0.58, 0.4]) {
        const src = canvas.toDataURL('image/webp', quality);
        if (src.length <= (logo ? 65000 : 240000)) return src;
    }
    throw new Error('Choose a smaller image.');
}

const defaults = {
    logo: '/mark.svg',
    logo_light: '/mark.svg',
    banner: '/inspection.png',
    banner_light: '/inspection-light.png',
};

export function Branding() {
    const { brand } = usePlatform();
    const form = useForm({ ...brand });
    const { data, setData, errors } = form;
    const { dark, setPalette, palette } = usePreference();
    const [preview, setPreview] = useState<boolean | null>(null);
    const previewDark = preview ?? dark;
    const mode = previewDark ? 'Dark' : 'Light';
    const { logo, favicon, banner } = brandAssets(data, data.palette, previewDark);
    const assets = previewDark ? (['logo', 'banner'] as const) : (['logo_light', 'banner_light'] as const);
    const [picked, pick] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function choose(key: keyof typeof defaults, file: File) {
        setBusy(true);
        setError('');
        try {
            setData(key, await encode(file, key.startsWith('logo')));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Cannot read image.');
        } finally {
            setBusy(false);
        }
    }
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.put('/administration/branding', {
                    preserveScroll: true,
                    onSuccess: () => {
                        if (picked) setPalette('');
                        pick(false);
                    },
                });
            }}
        >
            <div className="panel-head">
                <div>
                    <h2>Platform identity</h2>
                    <p>Shared across sign-in, navigation and the dashboard.</p>
                </div>
                <Button type="submit" disabled={busy || form.processing}>
                    Save changes
                </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="grid content-start gap-4">
                    {(
                        [
                            ['name', 'Application name', 32],
                            ['subtitle', 'Subtitle', 64],
                            ['tagline', 'Tagline', 96],
                        ] as const
                    ).map(([key, label, max]) => (
                        <label className="grid gap-1.5 font-medium" key={key}>
                            {label}
                            <Input
                                required
                                maxLength={max}
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                            />
                        </label>
                    ))}
                    <div>
                        <h3 className="mb-2 font-medium">Default color theme</h3>
                        <Colors
                            value={data.palette}
                            onChange={(color) => {
                                pick(true);
                                setData('palette', color);
                            }}
                        />
                        <p className="muted mt-2 text-xs">
                            {palette
                                ? 'Saving a theme selection also switches this browser to the platform theme.'
                                : 'Used unless a personal theme is selected in Appearance.'}
                        </p>
                    </div>
                </div>
                <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-medium">Brand preview</h3>
                        <div role="group" aria-label="Edit images for mode" className="flex gap-1">
                            {(
                                [
                                    ['Light', Sun],
                                    ['Dark', Moon],
                                ] as const
                            ).map(([label, Icon]) => (
                                <Button
                                    key={label}
                                    type="button"
                                    aria-pressed={mode === label}
                                    variant={mode === label ? 'primary' : 'secondary'}
                                    onClick={() => setPreview(label === 'Dark')}
                                >
                                    <Icon size={14} />
                                    {label}
                                </Button>
                            ))}
                        </div>
                    </div>
                    <div
                        data-palette={data.palette}
                        className={
                            (previewDark ? 'dark' : 'light') +
                            ' hero flex w-full aspect-[3/1] min-h-40 items-center overflow-hidden rounded border border-white/10 p-4'
                        }
                        style={tones(data.palette)}
                    >
                        <img className="cover-art" alt="" src={banner} />
                        <div className="relative max-w-[48%] break-words">
                            <img src={logo} alt="" className="mb-2 size-9 object-contain" />
                            <strong className="text-xl">
                                <Wordmark name={data.name} />
                            </strong>
                            <p className="brand-ink text-xs font-semibold">{data.subtitle}</p>
                            <p className="text-xs">{data.tagline}</p>
                        </div>
                    </div>
                    {assets.map((key) => (
                        <div key={key} className="asset-row">
                            <img
                                alt=""
                                src={key.startsWith('logo') ? logo : banner}
                                className={'h-9 w-12 rounded object-contain ' + (previewDark ? 'bg-black' : 'bg-white')}
                            />
                            <div className="grow">
                                <strong>
                                    {mode} {key.startsWith('logo') ? 'logo & favicon' : 'cover banner'}
                                </strong>
                                <p className="muted text-xs">
                                    {key.startsWith('logo') ? (
                                        <span className="flex items-center gap-1.5 mt-1">
                                            <img src={favicon} alt="" width={16} height={16} />
                                            Browser tab
                                        </span>
                                    ) : (
                                        '3:1 landscape'
                                    )}
                                </p>
                            </div>
                            <label className="secondary relative overflow-hidden focus-within:outline">
                                <ImagePlus size={14} />
                                Change
                                <input
                                    disabled={busy || form.processing}
                                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                                    type="file"
                                    aria-label={
                                        'Upload ' + mode.toLowerCase() + (key.startsWith('logo') ? ' logo' : ' banner')
                                    }
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) void choose(key, file);
                                        e.target.value = '';
                                    }}
                                />
                            </label>
                            <Button
                                type="button"
                                variant="secondary"
                                disabled={busy || form.processing}
                                title={
                                    'Restore default ' +
                                    mode.toLowerCase() +
                                    (key.startsWith('logo') ? ' logo' : ' banner')
                                }
                                onClick={() => {
                                    setData(key, defaults[key]);
                                    setError('');
                                }}
                            >
                                <RotateCcw size={14} />
                            </Button>
                        </div>
                    ))}
                    <p className="muted mt-2 text-xs">
                        Light and dark images are saved separately. PNG, JPEG or WebP · 10 MB per image.
                    </p>
                </div>
            </div>
            {(error || Object.keys(errors).length > 0) && (
                <p className="p-4 danger-text" role="alert">
                    {error || Object.values(errors)[0]}
                </p>
            )}
        </form>
    );
}
