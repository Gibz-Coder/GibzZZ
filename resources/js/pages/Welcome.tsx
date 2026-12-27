import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ScanLine } from 'lucide-react';
import { CoverArt, Logo } from '../components/branding/Logo';
import { Wordmark } from '../components/branding/Wordmark';
import { usePlatform } from '../hooks/usePlatform';
import { Theme } from '../providers/ThemeProvider';
import { ThemeToggle } from '../components/ui/ThemeControls';
export default function Welcome({ authenticated }: { authenticated: boolean }) {
    const { brand } = usePlatform();
    return (
        <Theme>
            <Head title={brand.name} />
            <main className="relative flex min-h-dvh flex-col">
                <header className="platform-header">
                    <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-3 py-3 sm:gap-3 sm:px-10 sm:py-4">
                        <Logo className="size-8 shrink-0 sm:size-10" />
                        <div className="mr-auto min-w-0 text-sm leading-tight sm:text-xl">
                            <Wordmark />
                        </div>
                        {!authenticated && (
                            <Link className="whitespace-nowrap sm:px-2" href="/login">
                                Log in
                            </Link>
                        )}
                        <Link className="primary" href={authenticated ? '/dashboard' : '/register'}>
                            {authenticated ? 'Dashboard' : 'Register'}
                        </Link>
                        <span aria-hidden="true" className="h-5 w-px bg-[var(--divider)]" />
                        <ThemeToggle />
                    </div>
                </header>
                <section className="mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-12 sm:px-10">
                    <div className="hero w-full overflow-hidden rounded-md border border-white/15 px-6 py-20 sm:px-14 sm:py-14 xl:py-24">
                        <CoverArt />
                        <div className="relative hero-copy">
                            <div className="flex items-center gap-2 text-xs font-semibold tracking-[.18em] uppercase brand-ink">
                                <ScanLine size={18} />
                                {brand.subtitle}
                            </div>
                            <h1 className="my-4 text-5xl sm:text-7xl">
                                <Wordmark />
                            </h1>
                            <p className="mb-8 text-lg tracking-wide">{brand.tagline}</p>
                            <Link href={authenticated ? '/dashboard' : '/login'} className="primary">
                                {authenticated ? 'Open dashboard' : 'Log in'}
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </Theme>
    );
}
