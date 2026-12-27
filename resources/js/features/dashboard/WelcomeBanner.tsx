import { Link } from '@inertiajs/react';
import { ScanLine } from 'lucide-react';
import { CoverArt } from '../../components/branding/Logo';
import { usePlatform } from '../../hooks/usePlatform';
import { Wordmark } from '../../components/branding/Wordmark';
export function WelcomeBanner() {
    const { brand } = usePlatform();
    return (
        <section className="hero flex min-h-64 items-center overflow-hidden rounded-md border border-white/10 px-6 py-12 sm:min-h-80 sm:px-12">
            <CoverArt />
            <div className="relative hero-copy">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-[.16em] uppercase brand-ink">
                    <ScanLine size={18} />
                    {brand.subtitle}
                </div>
                <h2 className="my-3 text-5xl lg:text-6xl">
                    <Link href="/">
                        <Wordmark />
                    </Link>
                </h2>
                <p className="text-lg tracking-wide">{brand.tagline}</p>
            </div>
        </section>
    );
}
