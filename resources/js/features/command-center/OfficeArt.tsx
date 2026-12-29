import { memo, type CSSProperties } from 'react';
import { departments, role, type Agent } from './office';

export const islands = [
    { x: 378, y: 452, cardX: 394, cardY: 219 },
    { x: 673, y: 303, cardX: 726, cardY: 99 },
    { x: 1058, y: 504, cardX: 1260, cardY: 357 },
    { x: 414, y: 650, cardX: 152, cardY: 581 },
    { x: 776, y: 694, cardX: 1002, cardY: 717 },
    { x: 1021, y: 322, cardX: 1080, cardY: 103 },
];

const seating: Record<number, number[][]> = {
    7: [
        [48, -43],
        [-20, -23],
        [34, 1],
        [-79, 4],
        [-18, 26],
        [30, 46],
        [-62, 48],
    ],
    6: [
        [43, -42],
        [-20, -19],
        [35, 4],
        [-79, 9],
        [-23, 29],
        [34, 49],
    ],
    5: [
        [45, -37],
        [-23, -16],
        [32, 9],
        [-82, 6],
        [-16, 49],
    ],
    4: [
        [52, -31],
        [-16, -12],
        [35, 20],
        [-30, 39],
    ],
};

function Furniture() {
    return (
        <defs>
            <filter id="occ-shadow" x="-60%" y="-70%" width="250%" height="250%">
                <feGaussianBlur stdDeviation="4" />
            </filter>
            <linearGradient id="occ-wood" x2="0" y2="100%">
                <stop stopColor="#ebd0a3" />
                <stop offset="1" stopColor="#c49e70" />
            </linearGradient>
            <radialGradient id="occ-leaves" cx="30%" cy="20%" r="80%">
                <stop stopColor="#93bb73" />
                <stop offset="1" stopColor="#2a5338" />
            </radialGradient>
            <g id="occ-plant">
                <ellipse fill="#302c1e" opacity=".42" cx="9" cy="1" rx="11" ry="4" />
                <path d="M-6 -12H6L4 0Q0 3 -4 0Z" fill="#895132" />
                <ellipse rx="6" ry="2.5" cy="-12" fill="#4d3b28" />
                <path d="M0 -10V-24" stroke="#684a27" strokeWidth="2" />
                <g fill="url(#occ-leaves)">
                    <circle cx="-4" cy="-18" r="6" />
                    <circle cx="3" cy="-21" r="6" />
                    <circle cy="-26" r="6" />
                    <circle cx="-1" cy="-17" r="5" />
                </g>
            </g>
            <g id="occ-station">
                <path d="M-21 -10H22L38 1L15 8L7 17L-12 10Z" fill="#151819" opacity=".38" filter="url(#occ-shadow)" />
                <path d="M-20 -16V3M19 -16V3" fill="none" stroke="#807a6a" strokeWidth="6" />
                <rect x="-24" y="-21" width="48" height="9" rx="1.3" fill="#9c7750" />
                <rect x="-24" y="-25" width="48" height="10" rx="1.3" fill="url(#occ-wood)" />
                <ellipse rx="6" ry="1.2" cy="-22" fill="#60503e" />
                <path d="M0 -26V-22" stroke="#2a2e32" strokeWidth="2" />
                <rect x="-11" y="-39" width="22" height="13" rx="1.3" fill="#252831" />
                <path d="M-10 -37H10V-27H-10Z" fill="#fffefa" />
                <path d="M-9 -35H8M-9 -33H-2M-9 -31H4" stroke="currentColor" strokeWidth="1.3" className="occ-screen" />
                <rect x="-8" y="-20" width="16" height="4" rx="1" fill="#52535a" />
                <rect x="16" y="-23" width="3.5" height="5" rx="1" fill="#f8f3e4" />
                <ellipse cx="17.75" cy="-23" rx="1.7" ry=".7" fill="#533621" />
            </g>
            <g id="occ-person">
                <ellipse rx="6" ry="2" cy="11" fill="#3f3b33" />
                <path stroke="#434341" strokeWidth="2.5" d="M0 3V11" />
                <path d="M-6 2V-9Q0 -14 6 -9V2" fill="currentColor" />
                <path fill="#b87f53" d="M-4 -14V-10Q0 -5 4 -10V-14Z" />
                <circle cy="-15" r="5.4" fill="#272321" />
                <path d="M-5 -16Q-2 -23 4 -18" stroke="#524336" strokeWidth="2" />
                <rect x="-6" y="-5" width="12" height="11" rx="2" fill="#444843" />
                <path d="M-5 -4H5" stroke="#676d60" />
            </g>
        </defs>
    );
}

function Platform({ hub = false }: { hub?: boolean }) {
    return (
        <g transform={hub ? 'scale(.65)' : undefined} strokeLinejoin="round">
            <path d="M-154 6L-23 83L154 -6V14L-23 103L-154 26Z" fill="#a59f91" />
            <path d="M-23 83L154 -6V14L-23 103Z" fill="#7d7a70" />
            <path d="M-154 6L23 -83L154 -6L-23 83Z" fill="var(--floor)" stroke="#e2dccc" strokeWidth="3" />
            <path d="M-153 6L-23 82L153 -6" fill="none" stroke="#fff9ec" strokeWidth="1.4" />
        </g>
    );
}

const points = [
    [-62, -8],
    [-42, -21],
    [-32, 10],
    [-20, -30],
    [-14, -3],
    [1, -17],
    [6, 9],
    [18, -37],
    [26, -5],
    [43, -21],
    [54, 3],
    [72, -13],
];

function Hub({ meeting }: { meeting: boolean }) {
    return (
        <g transform="translate(718 470)">
            <Platform hub />
            <use href="#occ-plant" x="74" y="2" />
            <g className="occ-neurons">
                {points.map(([x, y], i) => (
                    <g key={i}>
                        {points.slice(i + 1, i + 5).map(([a, b]) => (
                            <line
                                key={a}
                                x1={x}
                                y1={y}
                                x2={a}
                                y2={b}
                                stroke="currentColor"
                                strokeWidth=".7"
                                opacity=".5"
                            />
                        ))}
                        <circle cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} fill="currentColor" />
                    </g>
                ))}
            </g>
            {meeting &&
                [-1, 1].map((side) => (
                    <g key={side}>
                        <animateTransform
                            attributeName="transform"
                            type="translate"
                            from={side === 1 ? '280 30' : '-280 -22'}
                            to={String(side * 14) + ' 10'}
                            dur="2s"
                            fill="freeze"
                        />
                        <use href="#occ-person" color={side === 1 ? 'teal' : 'coral'} />
                    </g>
                ))}
        </g>
    );
}

export const OfficeArt = memo(function OfficeArt({
    busy,
    meeting,
    openAgent,
}: {
    busy: Set<string>;
    meeting: boolean;
    openAgent: (agent: Agent) => void;
}) {
    return (
        <svg
            viewBox="0 0 1440 860"
            role="group"
            aria-label="Office floor"
            className="absolute inset-0 size-full overflow-visible"
        >
            <Furniture />
            {islands.map(({ x, y }, i) => (
                <g key={i}>
                    <path
                        d={`M${170 + i * 92} -600 C${180 + i * 60} 210 ${x - 268} ${y - 213} ${x - 120} ${y + 3}`}
                        stroke={departments[i].color}
                        fill="none"
                        strokeDasharray="4 7"
                        opacity=".58"
                        className="occ-flow"
                    />
                    <path
                        d={`M${620 - i * 54} -600 Q${410 + i * 10} 120 ${x + 90} ${y - 40}`}
                        stroke={departments[i].color}
                        fill="none"
                        strokeDasharray="3 8"
                        opacity=".44"
                    />
                </g>
            ))}
            <g opacity=".16" filter="url(#occ-shadow)" transform="translate(47 69)" fill="#261f14" stroke="#261f14">
                {islands.map(({ x, y }, i) => (
                    <g key={i}>
                        <path d={`M718 470 L${x} ${y}`} strokeWidth="22" />
                        <path transform={`translate(${x} ${y})`} d="M-154 6L23 -83L154 -6L-23 83Z" />
                    </g>
                ))}
            </g>
            {islands.map(({ x, y }, i) => (
                <g key={i}>
                    <path d={`M718 477 L${x} ${y + 7}`} stroke="#918b7c" strokeWidth="20" />
                    <path d={`M718 471 L${x} ${y + 1}`} stroke="var(--bridge)" strokeWidth="22" />
                </g>
            ))}
            <Hub meeting={meeting} />
            {islands.map(({ x, y }, department) => {
                const { desks, color } = departments[department];
                return (
                    <g
                        key={department}
                        transform={`translate(${x} ${y})`}
                        style={{ color, '--floor': `color-mix(in srgb,${color} 16%, var(--bridge))` } as CSSProperties}
                    >
                        <Platform />
                        <use href="#occ-plant" x={department % 2 ? 106 : -126} y={department % 2 ? -18 : 14} />
                        {seating[desks.length].map(([dx, dy], seat) => {
                            const agent = { department, seat };
                            const name = role(agent);
                            const width = name.length * 5.3 + (seat === 0 ? 24 : 13);
                            return (
                                <g
                                    key={seat}
                                    transform={`translate(${dx} ${dy})`}
                                    className="occ-desk"
                                    role="button"
                                    tabIndex={0}
                                    aria-label={name + ' · ' + departments[department].name}
                                    onClick={() => openAgent(agent)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            openAgent(agent);
                                        }
                                    }}
                                >
                                    <title>{name}</title>
                                    <rect x="-25" y="-42" width="50" height="54" fill="transparent" />
                                    <use href="#occ-station" />
                                    <g
                                        className={busy.has(name) ? 'occ-working' : undefined}
                                        style={{ animationDelay: -(seat + department) * 0.37 + 's' }}
                                    >
                                        <use href="#occ-person" />
                                    </g>
                                    <g className="occ-name">
                                        <rect x={-width / 2} y="-60" width={width} height="15" rx="4" />
                                        <text textAnchor="middle" y="-49">
                                            {seat === 0 ? '★ ' : ''}
                                            {name.toUpperCase()}
                                        </text>
                                    </g>
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </svg>
    );
});
