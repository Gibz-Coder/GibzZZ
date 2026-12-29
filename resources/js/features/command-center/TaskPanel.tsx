import { CalendarClock, Maximize2, Minimize2, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input, Select } from '../../components/ui/Controls';
import { Button } from '../../components/ui/Button';
import { dayKey, departments, repeats, role, states, type Task, type Status, type Repeat } from './office';

export function DepartmentPicker({
    value,
    change,
    whole = false,
}: {
    value: number;
    change: (department: number) => void;
    whole?: boolean;
}) {
    return (
        <Select aria-label="Department" value={value} onChange={(e) => change(Number(e.target.value))}>
            {whole && <option value={-1}>Whole office</option>}
            {departments.map(({ name }, i) => (
                <option key={name} value={i}>
                    {name}
                </option>
            ))}
        </Select>
    );
}

export type NewTask = Omit<Task, 'id'>;

export function Composer({
    department,
    change,
    add,
    date,
}: {
    department: number;
    change: (id: number) => void;
    add: (task: NewTask) => void;
    date?: string;
}) {
    const [title, setTitle] = useState('');
    const [model, setModel] = useState('Sonnet');
    const [effort, setEffort] = useState('Auto');
    const [repeat, setRepeat] = useState<Repeat>('Once');
    const [team, setTeam] = useState(false);
    const [expanded, expand] = useState(false);
    const [schedule, setSchedule] = useState(!!date);
    const [day, setDay] = useState(date ?? dayKey(Date.now()));
    const [hour, setHour] = useState('09:00');
    const [error, setError] = useState('');
    const text = useRef<HTMLTextAreaElement>(null);
    const group = departments[department];
    function create() {
        if (!title.trim()) {
            setError('Enter a task.');
            text.current?.focus();
            return;
        }
        const time = schedule ? new Date(day + 'T' + hour).getTime() : Date.now();
        if (!Number.isFinite(time) || (schedule && time <= Date.now())) {
            setError('Choose a future date and time.');
            return;
        }
        if (repeat === 'Weekdays' && [0, 6].includes(new Date(time).getDay())) {
            setError('Choose a weekday for the first run.');
            return;
        }
        const match = group.desks.findIndex(([label]) =>
            label
                .toLowerCase()
                .split(' ')
                .some((word) => word.length > 3 && title.toLowerCase().includes(word)),
        );
        const seat = team ? 0 : Math.max(0, match);
        add({
            title: title.trim(),
            department,
            seat,
            time,
            status: schedule ? 'Scheduled' : 'In progress',
            progress: schedule ? 0 : 1,
            model,
            effort,
            team,
            repeat,
        });
        setTitle('');
        setError('');
        setTeam(false);
        setRepeat('Once');
        setSchedule(!!date);
        expand(false);
        text.current?.focus();
    }
    return (
        <div className="occ-compose compact" role="group" aria-label="New task">
            <div className={'flex items-start gap-1 ' + (expanded ? 'flex-col' : '')}>
                <div className="occ-department">
                    <i className="occ-dot" style={{ background: group.color }} />
                    <DepartmentPicker value={department} change={change} />
                </div>
                <textarea
                    aria-label="Task description"
                    placeholder="Type a task…"
                    ref={text}
                    rows={expanded ? 5 : 1}
                    maxLength={1200}
                    value={title}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        setError('');
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !e.repeat) {
                            e.preventDefault();
                            create();
                        }
                    }}
                />
                <button
                    aria-label={expanded ? 'Collapse editor' : 'Expand editor'}
                    className="occ-expand"
                    onClick={() => {
                        expand(!expanded);
                        text.current?.focus();
                    }}
                >
                    {expanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                </button>
            </div>
            <div className="occ-options">
                <Select aria-label="Model" value={model} onChange={(e) => setModel(e.target.value)}>
                    {['Sonnet', 'Opus', 'Fable'].map((m) => (
                        <option key={m}>{m}</option>
                    ))}
                </Select>
                <Select aria-label="Effort" value={effort} onChange={(e) => setEffort(e.target.value)}>
                    {['Auto', 'Low', 'Medium', 'High', 'Extra high', 'Max'].map((m) => (
                        <option key={m}>{m}</option>
                    ))}
                </Select>
                {!date && (
                    <button
                        title="Schedule task"
                        aria-label="Schedule task"
                        aria-pressed={schedule}
                        onClick={() => {
                            setSchedule(!schedule);
                            setRepeat('Once');
                            setError('');
                        }}
                    >
                        <CalendarClock size={13} />
                    </button>
                )}
                <button
                    aria-pressed={repeat !== 'Once'}
                    onClick={() => {
                        setRepeat(repeat === 'Once' ? 'Daily' : 'Once');
                        setSchedule(true);
                    }}
                >
                    Repeat
                </button>
                <button aria-pressed={team} onClick={() => setTeam(!team)}>
                    Team
                </button>
                <Button onClick={create}>Add</Button>
            </div>
            {schedule && (
                <div className="mt-2 flex flex-wrap gap-1">
                    <Input
                        type="date"
                        aria-label="Start date"
                        className="flex-1"
                        min={dayKey(Date.now())}
                        value={day}
                        onChange={(e) => setDay(e.target.value)}
                    />
                    <Input
                        type="time"
                        aria-label="Start time"
                        className="flex-1"
                        value={hour}
                        onChange={(e) => setHour(e.target.value)}
                    />
                    <Select aria-label="Frequency" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
                        {repeats.map((r) => (
                            <option key={r}>{r}</option>
                        ))}
                    </Select>
                </div>
            )}
            {error && (
                <p className="danger-text mt-1" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

function when(task: Task, now: number) {
    const minutes = Math.floor((now - task.time) / 60000);
    if (task.status === 'Scheduled')
        return new Date(task.time).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min';
    if (minutes < 1440) return Math.floor(minutes / 60) + ' h';
    return Math.floor(minutes / 1440) + ' d';
}

export function TaskRow({ task, open, now }: { task: Task; open: (task: Task) => void; now: number }) {
    const running = task.status === 'In progress';
    return (
        <button className="occ-row" onClick={() => open(task)}>
            <span className="occ-status" data-status={task.status}>
                {running ? task.progress + '%' : task.status}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block [overflow-wrap:anywhere]">{task.title}</span>
                <span className="occ-meta">
                    {role(task)} · {departments[task.department].name}
                    {task.team ? ' · Team' : ''}
                    {task.repeat !== 'Once' ? ' · ' + task.repeat : ''}
                </span>
                {running && (
                    <span className="occ-bar">
                        <span style={{ width: task.progress + '%' }} />
                    </span>
                )}
            </span>
            <time dateTime={new Date(task.time).toISOString()}>{when(task, now)}</time>
        </button>
    );
}

export function TaskPanel({
    tasks,
    focus,
    department,
    change,
    add,
    open,
    reset,
    now,
}: {
    tasks: Task[];
    focus: number | null;
    department: number;
    change: (id: number) => void;
    add: (task: NewTask) => void;
    open: (task: Task) => void;
    reset: () => void;
    now: number;
}) {
    const [state, filter] = useState<Status | 'All'>('All');
    const [search, setSearch] = useState<string | null>(null);
    const list = useRef<HTMLDivElement>(null);
    const scoped = tasks.filter(
        (t) =>
            (focus === null || t.department === focus) &&
            (!search ||
                (t.title + ' ' + role(t) + ' ' + departments[t.department].name)
                    .toLowerCase()
                    .includes(search.toLowerCase())),
    );
    const visible = scoped.filter((t) => state === 'All' || t.status === state);
    const order: Status[] = ['In progress', 'Waiting', 'Scheduled', 'Backlog', 'Done'];
    visible.sort(
        (a, b) =>
            order.indexOf(a.status) - order.indexOf(b.status) ||
            (a.status === 'Scheduled' ? a.time - b.time : b.time - a.time) ||
            b.id - a.id,
    );
    useEffect(() => {
        list.current?.scrollTo(0, 0);
    }, [focus, state, search]);
    return (
        <aside className="occ-tasks" aria-label="Tasks">
            <Composer
                department={department}
                change={change}
                add={(task) => {
                    add(task);
                    filter(task.status === 'Scheduled' ? 'Scheduled' : 'All');
                    setSearch(null);
                    list.current?.scrollTo(0, 0);
                }}
            />
            <div className="occ-task-heading">
                <h2>Task status</h2>
                {focus === null ? (
                    <span>Whole office</span>
                ) : (
                    <button onClick={reset}>
                        {departments[focus].name} <X size={12} />
                    </button>
                )}
                <button
                    aria-label={search === null ? 'Search tasks' : 'Close search'}
                    onClick={() => setSearch(search === null ? '' : null)}
                >
                    {search === null ? <Search size={14} /> : <X size={14} />}
                </button>
            </div>
            {search !== null && (
                <Input
                    type="search"
                    aria-label="Search tasks"
                    placeholder="Search tasks or agents"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            )}
            <div className="occ-filters">
                {(['All', ...states] as const).map((s) => (
                    <button key={s} aria-pressed={state === s} onClick={() => filter(s)}>
                        {s} <b>{s === 'All' ? scoped.length : scoped.filter((t) => t.status === s).length}</b>
                    </button>
                ))}
            </div>
            <div ref={list} className="occ-list">
                {visible.map((task) => (
                    <TaskRow key={task.id} task={task} open={open} now={now} />
                ))}
                {!visible.length && <p className="muted py-6 text-center">No matching tasks.</p>}
            </div>
        </aside>
    );
}
