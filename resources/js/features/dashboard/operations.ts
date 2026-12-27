import {
    Activity,
    Boxes,
    ChartNoAxesCombined,
    CircleCheck,
    CircleGauge,
    CircleX,
    Clock,
    Factory,
    Layers,
    Monitor,
    Settings,
    ShieldCheck,
    Timer,
    TriangleAlert,
    UserCheck,
    Users,
    type LucideIcon,
} from 'lucide-react';

type Metric = [label: string, value: string, icon: LucideIcon, color: string];
type Segment = [label: string, value: number, color: string];

export type Area = {
    name: string;
    icon: LucideIcon;
    color: string;
    metrics: Metric[];
    measure: string;
    trend: string;
    values: number[];
    target?: number[];
    scale: number[];
    breakdown?: { title: string; segments: Segment[]; unit: string };
    summary?: Metric[];
};

// One illustrative day. Production uses hourly readings, the other areas sample every three hours.
export const areas: Area[] = [
    {
        name: 'Production',
        icon: Factory,
        color: 'blue',
        metrics: [
            ['WIP', '12,480', Boxes, 'blue'],
            ['Output', '1,440k', Layers, 'teal'],
            ['Attainment', '99.3%', ChartNoAxesCombined, 'violet'],
            ['OEE', '92.3%', CircleGauge, 'amber'],
        ],
        measure: 'Output',
        trend: 'Production trend',
        values: [
            820, 860, 690, 760, 960, 910, 1120, 980, 720, 660, 1040, 840, 980, 1160, 980, 900, 1120, 1320, 1240, 1410,
            1330, 1380, 1370, 1440,
        ],
        target: [
            950, 920, 900, 940, 1080, 1030, 1190, 1090, 950, 900, 1080, 970, 1120, 1230, 1110, 1030, 1200, 1310, 1290,
            1400, 1380, 1410, 1400, 1450,
        ],
        scale: [0, 500, 1000, 1500],
        summary: [
            ['Turnaround', '1.8 h', Timer, 'blue'],
            ['Stagnant lots', '8', TriangleAlert, 'amber'],
            ['Track-out', '1,230k', Activity, 'teal'],
        ],
    },
    {
        name: 'Quality',
        icon: ShieldCheck,
        color: 'violet',
        metrics: [
            ['QC LRR', '99.3%', ShieldCheck, 'violet'],
            ['Defects', '12,480', TriangleAlert, 'red'],
            ['Yield', '99.1%', CircleCheck, 'teal'],
            ['Reject rate', '0.9%', CircleX, 'red'],
        ],
        measure: 'QC LRR',
        trend: 'Quality trend',
        values: [98.4, 98.5, 98.8, 98.7, 99, 99.2, 99.1, 99.3],
        scale: [96, 97, 98, 99, 100],
        breakdown: {
            title: 'Defects by type',
            segments: [
                ['Scratch', 32.1, 'cyan'],
                ['Chip', 28.4, 'violet'],
                ['Others', 39.5, 'amber'],
            ],
            unit: '%',
        },
    },
    {
        name: 'Equipment',
        icon: Settings,
        color: 'teal',
        metrics: [
            ['Machines', '320', Monitor, 'cyan'],
            ['Running', '302', CircleCheck, 'teal'],
            ['Down', '18', TriangleAlert, 'red'],
            ['Utilization', '91.2%', Activity, 'teal'],
        ],
        measure: 'Utilization',
        trend: 'Utilization trend',
        values: [86, 88, 87, 90, 89, 92, 91, 91.2],
        scale: [0, 25, 50, 75, 100],
        breakdown: {
            title: 'Machine status',
            segments: [
                ['Running', 302, 'teal'],
                ['Down', 18, 'red'],
            ],
            unit: '',
        },
    },
    {
        name: 'Manpower',
        icon: Users,
        color: 'amber',
        metrics: [
            ['Attendance', '98.6%', Users, 'amber'],
            ['On duty', '892', UserCheck, 'blue'],
            ['Utilization', '96.1%', CircleGauge, 'amber'],
            ['Overtime', '42 h', Clock, 'amber'],
        ],
        measure: 'Utilization',
        trend: 'Operator utilization',
        values: [72, 74, 78, 77, 83, 86, 90, 96.1],
        scale: [0, 25, 50, 75, 100],
        breakdown: {
            title: 'Staff by shift',
            segments: [
                ['Day', 52, 'blue'],
                ['Swing', 30, 'violet'],
                ['Night', 18, 'amber'],
            ],
            unit: '%',
        },
    },
];

export function hour(area: Area, index: number) {
    return String((index + 1) * (24 / area.values.length) - 1).padStart(2, '0') + ':00';
}
