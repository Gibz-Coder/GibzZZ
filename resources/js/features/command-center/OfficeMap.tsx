import { House, Minus, Plus } from 'lucide-react';
import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { OfficeArt, islands } from './OfficeArt';
import { agents, departments, role, type Agent, type Task } from './office';

type View = { zoom: number; x: number; y: number };
const home = { zoom: 1, x: 0, y: 0 };

function constrain({ zoom, x, y }: View) {
    zoom = Math.min(5, Math.max(1, zoom));
    const limit = (zoom - 1) * 50;
    return { zoom, x: Math.min(limit, Math.max(-limit, x)), y: Math.min(limit, Math.max(-limit, y)) };
}

export function OfficeMap({
    tasks,
    focus,
    select,
    openAgent,
    openBrain,
    meeting,
}: {
    tasks: Task[];
    focus: number | null;
    select: (department: number | null) => void;
    openAgent: (agent: Agent) => void;
    openBrain: () => void;
    meeting: boolean;
}) {
    const stage = useRef<HTMLDivElement>(null);
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const moved = useRef(false);
    const [view, setView] = useState<View | null>(null);
    const location = focus === null ? null : islands[focus];
    const zoom = typeof window !== 'undefined' && window.matchMedia('(max-width: 620px)').matches ? 3.6 : 2.45;
    const camera =
        view ??
        (location ? constrain({ zoom, x: (50 - location.x / 14.4) * zoom, y: (52 - location.y / 8.6) * zoom }) : home);
    const busy = useMemo(() => new Set(tasks.filter((t) => t.status === 'In progress').map(role)), [tasks]);

    function zoomBy(factor: number) {
        const zoom = Math.min(5, Math.max(1, camera.zoom * factor));
        setView(constrain({ zoom, x: (camera.x * zoom) / camera.zoom, y: (camera.y * zoom) / camera.zoom }));
    }
    function pan(event: PointerEvent<HTMLDivElement>) {
        const points = pointers.current;
        const previous = points.get(event.pointerId);
        if (!previous || !stage.current) return;
        const dx = event.clientX - previous.x,
            dy = event.clientY - previous.y;
        if (!moved.current && Math.hypot(dx, dy) < 4) return;
        moved.current = true;
        const other = [...points.values()].find((p) => p !== previous);
        if (other) {
            const from = Math.hypot(previous.x - other.x, previous.y - other.y);
            if (from > 0) zoomBy(Math.hypot(event.clientX - other.x, event.clientY - other.y) / from);
        } else {
            const { clientWidth: w, clientHeight: h } = stage.current;
            setView(constrain({ ...camera, x: camera.x + (100 * dx) / w, y: camera.y + (100 * dy) / h }));
        }
        points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    return (
        <div className="occ-map" role="region" aria-label="Office map">
            <div
                className="occ-viewport"
                data-zoomed={camera.zoom > 1}
                onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    moved.current = false;
                    (event.target as Element).setPointerCapture(event.pointerId);
                    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
                }}
                onFocus={(event) => {
                    if (camera.zoom === 1 || !event.target.matches(':focus-visible')) return;
                    const box = event.currentTarget.getBoundingClientRect();
                    const target = event.target.getBoundingClientRect();
                    if (
                        target.top < box.top ||
                        target.left < box.left ||
                        target.right > box.right ||
                        target.bottom > box.bottom
                    )
                        setView(home);
                }}
                onPointerMove={pan}
                onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
                onClickCapture={(e) => {
                    if (e.detail && moved.current) e.stopPropagation();
                }}
                onWheel={(e) => {
                    if (!e.ctrlKey && !e.metaKey && e.deltaY && window.matchMedia('(pointer:fine)').matches)
                        zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
                }}
            >
                <div
                    ref={stage}
                    className="occ-stage"
                    style={
                        {
                            transform: `translate(${camera.x}%, ${camera.y}%) scale(${camera.zoom})`,
                            '--counter': 1 / Math.pow(camera.zoom, 0.8),
                        } as CSSProperties
                    }
                >
                    <OfficeArt busy={busy} openAgent={openAgent} meeting={meeting} />
                    <button className="occ-brain occ-label" onClick={openBrain} title="Open notes (G)">
                        The Brain <b>{agents.length}</b> notes
                    </button>
                    {departments.map(({ name, color, desks, metrics }, i) => {
                        const { cardX, cardY } = islands[i];
                        const counts = ['In progress', 'Backlog', 'Done'].map(
                            (status) => tasks.filter((t) => t.department === i && t.status === status).length,
                        );
                        return (
                            <button
                                key={name}
                                className="occ-summary"
                                data-working={counts[0] > 0}
                                aria-label={name + ', ' + desks.length + ' agents'}
                                aria-pressed={focus === i}
                                style={
                                    {
                                        left: 'max(44px, ' + cardX / 14.4 + '%)',
                                        top: cardY / 8.6 + '%',
                                        '--dept': color,
                                        animationDelay: (i - 1) * 4 + 's',
                                    } as CSSProperties
                                }
                                onClick={() => {
                                    setView(null);
                                    select(focus === i ? null : i);
                                }}
                            >
                                <span className="occ-label">
                                    <i className="occ-dot" />
                                    {name}
                                </span>
                                <span className="occ-total">
                                    <b>{desks.length}</b> agents
                                </span>
                                <span className="occ-metrics">
                                    {metrics.map(([label, value]) => (
                                        <span key={label}>
                                            {label}
                                            <b>{value}</b>
                                        </span>
                                    ))}
                                </span>
                                <span className="occ-counts">
                                    {['Doing', 'Next', 'Done'].map((label, j) => (
                                        <span key={label}>
                                            {label} <b>{counts[j]}</b>
                                        </span>
                                    ))}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
            {focus !== null && (
                <button
                    className="occ-back occ-label"
                    onClick={() => {
                        setView(null);
                        select(null);
                    }}
                >
                    ← Whole office · {departments[focus].name}
                </button>
            )}
            {focus !== null && (
                <div className="occ-readings">
                    {departments[focus].metrics.map(([label, value]) => (
                        <span key={label}>
                            {label} <b>{value}</b>
                        </span>
                    ))}
                </div>
            )}
            <div className="occ-zoom">
                <button title="Zoom in" aria-label="Zoom in" disabled={camera.zoom >= 5} onClick={() => zoomBy(1.3)}>
                    <Plus size={17} />
                </button>
                <button
                    title="Zoom out"
                    aria-label="Zoom out"
                    disabled={camera.zoom <= 1}
                    onClick={() => zoomBy(1 / 1.3)}
                >
                    <Minus size={17} />
                </button>
                <button
                    title="Reset view"
                    aria-label="Reset view"
                    onClick={() => {
                        setView(null);
                        select(null);
                    }}
                >
                    <House size={15} />
                </button>
            </div>
        </div>
    );
}
