import { useId, useState } from 'react';
import { type Area, hour } from './operations';

export function Breakdown({ breakdown }: { breakdown: NonNullable<Area['breakdown']> }) {
    const { title, segments, unit } = breakdown;
    const total = segments.reduce((sum, [, value]) => sum + value, 0);
    return (
        <figure className="flex min-w-0 flex-col">
            <figcaption>{title}</figcaption>
            <div className="flex grow items-center gap-3">
                <svg viewBox="0 0 100 100" className="donut" aria-hidden="true">
                    {segments.map(([label, value, color], i) => {
                        const start = segments.slice(0, i).reduce((sum, [, v]) => sum + v, 0);
                        return (
                            <circle
                                key={label}
                                data-series={color}
                                r="41"
                                cx="50"
                                cy="50"
                                fill="none"
                                stroke="var(--series)"
                                strokeWidth="14"
                                pathLength={total}
                                strokeDasharray={`${value - total * 0.006} ${total}`}
                                strokeDashoffset={-start}
                                transform="rotate(-90 50 50)"
                            />
                        );
                    })}
                    {!unit && (
                        <text x="50" y="55" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
                            {((segments[0][1] * 100) / total).toFixed(1)}%
                        </text>
                    )}
                </svg>
                <dl className="chart-key grow space-y-1">
                    {segments.map(([label, value, color]) => (
                        <div key={label} className="flex items-center justify-between gap-1" data-series={color}>
                            <dt>
                                <i />
                                {label}
                            </dt>
                            <dd className="font-semibold">
                                {value}
                                {unit}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </figure>
    );
}

export function Trend({ area }: { area: Area }) {
    const id = useId();
    const [reading, setReading] = useState<number | null>(null);
    const { values, target, scale } = area;
    const min = scale[0],
        max = scale[scale.length - 1];
    const step = 100 / values.length;
    const x = (i: number) => (i + 0.5) * step;
    const y = (v: number) => (100 * (max - v)) / (max - min);
    const points = (target ?? values).map((v, i) => `${x(i)},${y(v)}`).join(' ');
    return (
        <figure className="trend">
            <figcaption className="flex flex-wrap items-center justify-between gap-x-2">
                {area.trend}
                {target && (
                    <span className="chart-key flex gap-2">
                        <span>
                            <i />
                            Output
                        </span>
                        <span data-series="cyan">
                            <i />
                            Target
                        </span>
                    </span>
                )}
            </figcaption>
            <div
                className="plot"
                aria-hidden="true"
                onPointerLeave={() => setReading(null)}
                onPointerMove={(event) => {
                    const bounds = event.currentTarget.getBoundingClientRect();
                    setReading(
                        Math.min(
                            values.length - 1,
                            Math.max(0, Math.floor(((event.clientX - bounds.left) / bounds.width) * values.length)),
                        ),
                    );
                }}
            >
                {scale.map((tick) => (
                    <div key={tick} className="grid-line" style={{ top: y(tick) + '%' }}>
                        <span>
                            {target ? (tick >= 1000 ? tick / 1000 + 'M' : tick ? tick + 'k' : '0') : tick + '%'}
                        </span>
                    </div>
                ))}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute size-full overflow-visible">
                    <defs>
                        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                            <stop
                                stopColor={target ? 'var(--chart-cyan)' : 'var(--series)'}
                                stopOpacity={target ? 1 : 0.35}
                            />
                            <stop
                                offset="1"
                                stopColor={target ? 'var(--color-blue-700)' : 'var(--series)'}
                                stopOpacity={target ? 1 : 0.02}
                            />
                        </linearGradient>
                    </defs>
                    {target ? (
                        values.map((value, i) => (
                            <rect
                                key={hour(area, i)}
                                x={x(i) - step * 0.29}
                                y={y(value)}
                                width={step * 0.58}
                                height={100 - y(value)}
                                rx=".35"
                                fill={`url(#${id})`}
                            />
                        ))
                    ) : (
                        <polygon points={`${x(0)},100 ${points} ${x(values.length - 1)},100`} fill={`url(#${id})`} />
                    )}
                    <polyline
                        points={points}
                        fill="none"
                        stroke={target ? 'var(--chart-cyan)' : 'var(--series)'}
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                {(target ?? values).map((value, i) => (
                    <span key={hour(area, i)} className="point" style={{ left: x(i) + '%', top: y(value) + '%' }} />
                ))}
                {reading !== null && (
                    <div className="reading" style={{ left: x(reading) + '%' }}>
                        <span className={reading >= values.length / 2 ? 'right-0' : 'left-0'}>
                            {hour(area, reading)} · {values[reading]}
                            {target ? 'k / ' + target[reading] + 'k' : '%'}
                        </span>
                    </div>
                )}
            </div>
            <span className="sr-only">
                {values.length} sample readings. Open {area.name} details for the data table.
            </span>
        </figure>
    );
}
