import { usePage } from '@inertiajs/react';
import { createContext, useContext } from 'react';
export const BrandAssets = createContext({ logo: '/mark.svg', banner: '/inspection.png' });
export type Brand = {
    name: string;
    subtitle: string;
    tagline: string;
    logo: string;
    banner: string;
    logo_light: string;
    banner_light: string;
    palette: string;
};
type Access = { owner: boolean; branding: boolean; directory: boolean; resets: boolean };
export function usePlatform() {
    const { brand, access } = usePage<{ brand: Brand; access: Access }>().props;
    return { brand, access, admin: Object.values(access).some(Boolean) };
}
export function Logo({ className }: { className: string }) {
    const { logo } = useContext(BrandAssets);
    return <img className={className + ' object-contain'} src={logo} alt="" />;
}
export function Wordmark({ name }: { name?: string }) {
    const { brand } = usePlatform();
    const text = name ?? brand.name;
    const split = text.search(/[- ]/);
    return (
        <span className="wordmark font-extrabold tracking-tight break-words">
            {split < 0 ? (
                <span className="brand-ink">{text}</span>
            ) : (
                <>
                    {text.slice(0, split)}
                    <span className="brand-ink">{text.slice(split)}</span>
                </>
            )}
        </span>
    );
}

export function CoverArt() {
    const { banner } = useContext(BrandAssets);
    return <img className="cover-art" src={banner} alt="" />;
}
