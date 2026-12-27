import { Link } from '@inertiajs/react';
import { Logo } from '../../components/branding/Logo';
import { Wordmark } from '../../components/branding/Wordmark';
import { usePlatform } from '../../hooks/usePlatform';
import { areas, type Area } from './operations';

// Trace endpoints in the upper left quadrant, mirrored around the chip.
const traces = [
    [22, 100, 'H79 L108 129 V178 L156 226'],
    [46, 75, 'H110 L138 103 V156 L188 206'],
    [76, 45, 'H131 L161 75 V156 L210 205'],
    [13, 168, 'H64 L113 217 H153'],
    [52, 199, 'H85 L117 231 H151'],
    [21, 141, 'H84 L146 203'],
    [99, 18, 'H150 L179 47 V153 L221 195 V210'],
    [132, 137, 'V112 L112 92 H88'],
    [187, 10, 'V44 L201 58'],
    [102, 163, 'V145 L74 117 H57'],
    [169, 184, 'L155 170 V134'],
    [202, 131, 'V158 L227 183 V207'],
] as const;

function Circuit() {
    return (
        <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 500 570"
            role="img"
            aria-labelledby="core-title core-desc"
        >
            <title id="core-title">Operations core</title>
            <desc id="core-desc">
                Production, Quality, Equipment and Manpower connect to the central platform. Select a department to
                inspect its sample readings.
            </desc>
            <defs>
                <linearGradient id="pin">
                    <stop stopColor="var(--color-amber-600)" />
                    <stop offset=".44" stopColor="var(--color-amber-100)" />
                    <stop offset="1" stopColor="var(--color-amber-500)" />
                </linearGradient>
                <g id="traces">
                    {traces.map(([x, y, path]) => (
                        <g key={x} opacity={0.38 + (y % 5) * 0.12}>
                            <path d={`M${x} ${y} ${path}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
                            <circle cx={x} cy={y} r="2.6" fill="var(--signal)" />
                        </g>
                    ))}
                </g>
                <g id="socket">
                    {Array.from({ length: 13 }, (_, i) => (
                        <rect key={i} x={158 + i * 14.5} y="192" width="9" height="18" rx="2" fill="url(#pin)" />
                    ))}
                    {Array.from({ length: 10 }, (_, i) => (
                        <rect key={i} x="137" y={215 + i * 14.5} width="17" height="9" rx="2" fill="url(#pin)" />
                    ))}
                </g>
            </defs>
            {[
                '',
                'translate(500 0) scale(-1 1)',
                'translate(0 570) scale(1 -1)',
                'translate(500 570) scale(-1 -1)',
            ].map((transform) => (
                <use key={transform} href="#traces" transform={transform} />
            ))}
            {['M250 198V128', 'M145 285H99', 'M355 285H401', 'M250 372V442'].map((d, i) => (
                <g key={d} data-series={areas[i].color} stroke="var(--series)">
                    <path d={d} strokeWidth="9" opacity=".18" />
                    <path d={d} strokeWidth="2" />
                    <path className="signal-flow" d={d} strokeWidth="4" strokeLinecap="round" strokeDasharray="3 22" />
                </g>
            ))}
            <rect
                x="128"
                y="185"
                width="244"
                height="200"
                rx="16"
                fill="var(--core-face)"
                stroke="currentColor"
                opacity=".55"
            />
            <use href="#socket" />
            <use href="#socket" transform="rotate(180 250 285)" />
            <rect
                x="149"
                y="205"
                width="202"
                height="160"
                rx="10"
                fill="var(--core-face)"
                stroke="var(--signal)"
                strokeWidth="3"
            />
            <rect x="156" y="212" width="188" height="146" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
            <path
                d="M164 241V220H185 M315 220H336V241 M164 329V350H185 M315 350H336V329"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
            />
            <circle cx="172" cy="228" r="3" fill="var(--signal)" />
        </svg>
    );
}

export function OperationsCore({ select }: { select: (area: Area) => void }) {
    const { brand } = usePlatform();
    return (
        <section className="operations-core" aria-label="Operations diagram">
            <div className="circuit">
                <Circuit />
                <Link href="/" className="core-brand" title={brand.name} aria-label={brand.name + ' home'}>
                    <Logo className="size-[26%]" />
                    <span className="line-clamp-2 wrap-anywhere">
                        <Wordmark />
                    </span>
                    <span className="core-label">Operations core</span>
                </Link>
                {areas.map(({ name, icon: Icon, color }, i) => (
                    <button
                        type="button"
                        key={name}
                        data-series={color}
                        className="core-node"
                        aria-haspopup="dialog"
                        onClick={() => select(areas[i])}
                    >
                        <Icon size="27%" />
                        {name}
                    </button>
                ))}
            </div>
        </section>
    );
}
