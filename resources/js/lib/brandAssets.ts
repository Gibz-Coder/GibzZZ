import type { Brand } from '../types/platform';
import type { CSSProperties } from 'react';
import mark from '../../../public/mark.svg?raw';
import tabIcon from '../../../public/favicon.svg?raw';

const colors = {
    default: ['#171717', '#ededed'],
    blue: ['#116bcc', '#54beff'],
    teal: ['#007970', '#44e5c6'],
    violet: ['#6d3cc7', '#ba9aff'],
    amber: ['#a34d06', '#ffc356'],
    rose: ['#bc2255', '#ff8ead'],
};
export const palettes = Object.keys(colors);
function pair(palette: string) {
    return Object.hasOwn(colors, palette) ? colors[palette as keyof typeof colors] : colors.default;
}
function brandColors(palette: string) {
    return palette === 'default' ? ['#2355bd', '#83afff'] : pair(palette);
}
export function tones(palette: string) {
    const [accent, bright] = pair(palette);
    const [ink, glow] = brandColors(palette);
    return { '--accent': accent, '--bright': bright, '--brand-light': ink, '--brand-dark': glow } as CSSProperties;
}
export function brandAssets(brand: Brand, palette: string, dark: boolean) {
    const logoKey = dark ? 'logo' : 'logo_light';
    const bannerKey = dark ? 'banner' : 'banner_light';
    return {
        ...brandIcons(brand[logoKey], palette, dark),
        banner: brand[bannerKey],
    };
}

function vectorUrl(svg: string, accent: string, highlight: string, edge: string) {
    const themed = svg
        .replaceAll('#174fae', edge)
        .replaceAll('#1274ed', accent)
        .replaceAll('#2398ff', accent)
        .replaceAll('#00caff', highlight)
        .replaceAll('#79e6ff', highlight);
    return 'data:image/svg+xml,' + encodeURIComponent(themed);
}

function brandIcons(source: string, palette: string, dark: boolean) {
    if (source !== '/mark.svg') return { logo: source, favicon: source };
    const [ink, glow] = brandColors(palette);
    const accent = palette === 'default' ? '#1274ed' : ink;
    const highlight = palette === 'default' ? '#55ddff' : glow;
    const edge = dark ? glow : ink;
    return {
        logo: vectorUrl(mark, accent, highlight, edge),
        favicon: vectorUrl(tabIcon, dark ? highlight : accent, highlight, edge),
    };
}
