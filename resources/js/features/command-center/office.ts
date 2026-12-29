export const departments = [
    {
        name: 'Marketing',
        color: 'var(--color-red-400)',
        metrics: [
            ['New insights', '3'],
            ['Cost per user', '$41'],
        ],
        queue: 6,
        done: 8,
        desks: [
            ['Marketing lead', 'Plan the spring campaign'],
            ['Research', 'Compare pricing across three competitors'],
            ['Newsletter', 'Outline the January newsletter'],
            ['Graphic design', 'Design the new landing page artwork'],
            ['Paid social', 'Review spend by audience'],
            ['Organic social', 'Prepare a launch carousel'],
            ['Video editor', 'Cut a short product walkthrough'],
        ],
    },
    {
        name: 'Emails',
        color: 'var(--color-emerald-400)',
        metrics: [
            ['Emails sent', '128'],
            ['Replies drafted', '41'],
        ],
        queue: 4,
        done: 8,
        desks: [
            ['Emails lead', 'Check the shared inbox for urgent requests'],
            ['Client emails', 'Draft a welcome message for Oak Studio'],
            ['Internal emails', 'Summarize the weekly project updates'],
            ['Vendor emails', 'Check the next supplier renewal date'],
            ['Contractor emails', 'Request availability for next month'],
        ],
    },
    {
        name: 'Sales',
        color: 'var(--color-yellow-400)',
        metrics: [
            ['Calls S · A · J', '14 · 31 · 17'],
            ['New managers', '5'],
            ['Auto-onboarded', '17'],
        ],
        queue: 4,
        done: 5,
        desks: [
            ['Sales lead', 'Update the quarterly revenue forecast'],
            ['Lead research', 'Find matching accounts in the region'],
            ['Inbound leads', 'Merge duplicate enquiries in the pipeline'],
            ['Prospecting', 'Research potential distribution partners'],
            ['Proposals', 'Revise the annual growth proposal'],
            ['Follow-ups', 'Follow up with North Pier on the estimate'],
        ],
    },
    {
        name: 'Operations',
        color: 'var(--color-purple-400)',
        metrics: [
            ['Proposals made', '6'],
            ['New insights', '5'],
        ],
        queue: 6,
        done: 5,
        desks: [
            ['Operations lead', 'Plan the next cross-team meeting'],
            ['Intelligence', 'Collect new industry announcements'],
            ['Legal review', 'Check the service agreement renewal terms'],
            ['Compliance', 'Compare the latest policy revisions'],
            ['Reporting', 'Compile weekly progress across all teams'],
            ['Dashboards', 'Validate the operating metrics'],
        ],
    },
    {
        name: 'Finance',
        color: 'var(--color-indigo-400)',
        metrics: [
            ['Invoices issued', '23'],
            ['Bills paid', '14'],
        ],
        queue: 3,
        done: 7,
        desks: [
            ['Finance lead', 'Review the monthly cash flow'],
            ['Invoicing', 'Prepare invoices for approved milestones'],
            ['Payables', 'Match purchase orders with receipts'],
            ['Reconciliation', 'Reconcile the travel expense report'],
        ],
    },
    {
        name: 'Delivery',
        color: 'var(--color-sky-300)',
        metrics: [
            ['Reports sent', '9'],
            ['On track', '11 / 12'],
        ],
        queue: 9,
        done: 8,
        desks: [
            ['Delivery lead', 'Review the milestone calendar'],
            ['Project coordinator', 'Confirm the handover time with each team'],
            ['Quality assurance', 'Check the project release checklist'],
            ['Client reports', 'Draft a monthly progress summary'],
            ['Client assets', 'Sort the new product photographs'],
            ['Design assistant', 'Prepare a print-ready brand kit'],
            ['Onboarding', 'Check in with Willow House after week one'],
        ],
    },
];

export type Agent = { department: number; seat: number };
export function role({ department, seat }: Agent) {
    return departments[department].desks[seat][0];
}

export const agents = departments.flatMap(({ desks }, department) => desks.map((_, seat) => ({ department, seat })));
export const states = ['Scheduled', 'Backlog', 'In progress', 'Waiting', 'Done'] as const;
export type Status = (typeof states)[number];
export const repeats = ['Once', 'Daily', 'Weekdays', 'Weekly', 'Monthly'] as const;
export type Repeat = (typeof repeats)[number];

export type Task = Agent & {
    id: number;
    title: string;
    status: Status;
    progress: number;
    time: number;
    model: string;
    effort: string;
    repeat: Repeat;
    team: boolean;
};

export function dayKey(time: number) {
    const date = new Date(time);
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}

export function nextRun(time: number, repeat: Repeat) {
    const next = new Date(time);
    if (repeat === 'Monthly') {
        const day = next.getDate();
        next.setMonth(next.getMonth() + 2, 0);
        next.setDate(Math.min(day, next.getDate()));
    } else {
        next.setDate(next.getDate() + (repeat === 'Weekly' ? 7 : 1));
        while (repeat === 'Weekdays' && [0, 6].includes(next.getDay())) next.setDate(next.getDate() + 1);
    }
    return next.getTime();
}

export function sampleTasks(now: number) {
    const tasks: Task[] = [];
    for (const status of ['In progress', 'Backlog', 'Done'] as const) {
        departments.forEach(({ desks, queue, done }, department) => {
            const count = status === 'Backlog' ? queue : status === 'Done' ? done : desks.length;
            for (let i = 0; i < count; i++) {
                const seat = i % desks.length;
                const id = tasks.length + 1;
                const title = desks[seat][1];
                const phase = i >= desks.length ? 'Quarterly review' : status === 'Done' ? 'Brief approved' : 'Review';
                tasks.push({
                    department,
                    seat,
                    id,
                    status,
                    title: status === 'In progress' ? title : phase + ' · ' + title,
                    time: now - (status === 'Done' ? ((id % 14) + 1) * 86400000 : ((id * 13) % 37) * 8000),
                    progress: status === 'Done' ? 100 : status === 'Backlog' ? 0 : 10 + ((id * 7) % 26),
                    model: 'Sonnet',
                    effort: 'Auto',
                    repeat: 'Once',
                    team: false,
                });
            }
        });
    }
    return tasks;
}

// One simulation tick. Scheduled routines keep their own slot and create a separate run.
export function advance(tasks: Task[], now: number) {
    const updated: Task[] = [];
    let id = Math.max(0, ...tasks.map((task) => task.id));
    for (const task of tasks) {
        if (task.status === 'Scheduled' && task.time <= now) {
            if (task.repeat !== 'Once') {
                let time = nextRun(task.time, task.repeat);
                while (time <= now) time = nextRun(time, task.repeat);
                updated.push({ ...task, time });
            }
            updated.unshift({
                ...task,
                id: task.repeat === 'Once' ? task.id : ++id,
                repeat: 'Once',
                status: 'Backlog',
                time: now,
            });
        } else if (task.status === 'In progress') {
            const progress = Math.min(100, task.progress + (task.team ? 4 : 1 + (task.id % 3)));
            updated.push(progress === 100 ? { ...task, progress, status: 'Done', time: now } : { ...task, progress });
        } else updated.push(task);
    }
    const busy = new Set(updated.filter((task) => task.status === 'In progress').map(role));
    return updated.map((task): Task => {
        if (task.status !== 'Backlog' || busy.has(role(task))) return task;
        busy.add(role(task));
        return { ...task, status: 'In progress', time: now, progress: 1 };
    });
}
