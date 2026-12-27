import {
    Activity,
    ArrowDown,
    ArrowUp,
    Bell,
    BrainCircuit,
    Database,
    Monitor,
    Settings,
    ShieldCheck,
    Users,
    Wifi,
    type LucideIcon,
} from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../../components/ui/Feedback';
import { Card } from '../../components/ui/Surface';

const activity = [
    ['23:00', 'Machine VI-025 is back online', 'teal'],
    ['22:58', 'Lot MLCC-004 completed', 'blue'],
    ['22:56', 'Defect rate increased on VI-015', 'amber'],
    ['22:54', 'New lot received · MLCC-005', 'blue'],
    ['22:51', 'Operator assigned to VI-025', 'violet'],
    ['22:44', 'Machine VI-025 stopped', 'red'],
    ['22:35', 'Inspection started · MLCC-004', 'blue'],
];
const alerts = [
    ['High', '8 lots waiting for over 2 hours', '10 min'],
    ['High', 'Frequent downtime on VI-025', '15 min'],
    ['Medium', 'Defect rate up 0.3 pp', '20 min'],
    ['Info', 'QC LRR reached 99.3%', '30 min'],
    ['Medium', 'VI-012 requires calibration', '45 min'],
    ['Info', 'Night shift handover complete', '1 hr'],
] as const;
const tools: [string, string, LucideIcon, string][] = [
    ['MES', 'Connected', Database, 'blue'],
    ['Inspection PCs', 'Online', Monitor, 'cyan'],
    ['Equipment', 'Monitoring', Settings, 'teal'],
    ['QC database', 'Connected', ShieldCheck, 'violet'],
    ['Attendance', 'Connected', Users, 'blue'],
    ['Ollama AI', 'Ready', BrainCircuit, 'violet'],
];

function Feed({
    title,
    icon: Icon,
    color,
    rows,
    limit,
}: {
    title: string;
    icon: LucideIcon;
    color: string;
    rows: ReactNode[];
    limit: number;
}) {
    const [expanded, setExpanded] = useState(false);
    const id = useId();
    const Arrow = expanded ? ArrowUp : ArrowDown;
    return (
        <Card className="status-panel" data-series={color}>
            <header className="flex items-center justify-between">
                <h2>
                    <Icon size={15} />
                    {title}
                </h2>
                <button
                    className="details-link"
                    type="button"
                    aria-controls={id}
                    aria-expanded={expanded}
                    aria-label={(expanded ? 'Show fewer · ' : 'View all · ') + title}
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? 'Show less' : 'View all'} <Arrow size={12} />
                </button>
            </header>
            <ul id={id}>{expanded ? rows : rows.slice(0, limit)}</ul>
        </Card>
    );
}

export function StatusPanels() {
    return (
        <>
            <Feed
                title="Recent activity"
                color="teal"
                icon={Activity}
                limit={5}
                rows={activity.map(([time, event, color]) => (
                    <li key={time} data-series={color}>
                        <time className="muted">{time}</time>
                        <i />
                        {event}
                    </li>
                ))}
            />
            <Feed
                title="Needs your attention"
                color="red"
                icon={Bell}
                limit={4}
                rows={alerts.map(([level, event, age]) => (
                    <li key={event}>
                        <Badge tone={level === 'High' ? 'danger' : level === 'Medium' ? 'warning' : 'info'}>
                            {level}
                        </Badge>
                        {event}
                        <span className="muted ml-auto shrink-0">{age}</span>
                    </li>
                ))}
            />
            <Card className="status-panel" data-series="blue">
                <h2>
                    <Wifi size={15} />
                    Tools connected
                </h2>
                <ul className="tool-list">
                    {tools.map(([name, status, Icon, color]) => (
                        <li key={name} data-series={color}>
                            <Icon size={17} className="shrink-0" />
                            <div>
                                {name}
                                <span className="muted block font-normal">
                                    <i />
                                    {status}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            </Card>
        </>
    );
}
