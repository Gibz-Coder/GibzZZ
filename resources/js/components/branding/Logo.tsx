import { createContext, useContext } from 'react';
export const BrandAssets = createContext({ logo: '/mark.svg', banner: '/inspection.png' });
export function Logo({ className }: { className: string }) {
    const { logo } = useContext(BrandAssets);
    return <img className={className + ' object-contain'} src={logo} alt="" />;
}
export function CoverArt() {
    const { banner } = useContext(BrandAssets);
    return <img className="cover-art" src={banner} alt="" />;
}
