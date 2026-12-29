import {
    Infinity as InfinityIcon,
    PenTool,
    ChartPie,
    ContactRound,
    Files,
    Triangle,
    ScanSearch,
    MessageCircle,
    Zap,
    Handshake,
    Calculator,
    CreditCard,
    Notebook,
    Mail,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Controls';
import { agents, departments, role, states, type Agent, type Status, type Task } from './office';
import { TaskRow } from './TaskPanel';

type OpenAgent = (agent: Agent) => void;
type OpenTask = (task: Task) => void;

export function Board({
    tasks,
    openAgent,
    openTask,
    now,
}: {
    tasks: Task[];
    openAgent: OpenAgent;
    openTask: OpenTask;
    now: number;
}) {
    const [filter, setFilter] = useState<Status | 'All'>('All');
    const [search, find] = useState('');
    return (
        <>
            <div className="mb-4 flex flex-wrap gap-2 compact">
                <Input
                    type="search"
                    aria-label="Search board"
                    placeholder="Search tasks or agents"
                    value={search}
                    onChange={(e) => find(e.target.value)}
                    className="flex-1 basis-48"
                />
                <div>
                    <Select
                        aria-label="Status"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as Status | 'All')}
                    >
                        {['All', ...states].map((s) => (
                            <option key={s}>{s}</option>
                        ))}
                    </Select>
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {departments.map((group, department) => {
                    const matches = tasks.filter(
                        (t) =>
                            t.department === department &&
                            (filter === 'All' || filter === t.status) &&
                            (t.title + ' ' + role(t)).toLowerCase().includes(search.toLowerCase()),
                    );
                    return (
                        <section className="grid min-w-0 content-start gap-2" key={group.name}>
                            <h3 className="section-title flex items-center gap-2">
                                <i className="occ-dot" style={{ background: group.color }} />
                                {group.name} · {matches.length}
                            </h3>
                            <div className="flex flex-wrap gap-1">
                                {group.desks.map(([name], seat) => (
                                    <Button
                                        variant="secondary"
                                        key={name}
                                        onClick={() => openAgent({ department, seat })}
                                    >
                                        {name}
                                    </Button>
                                ))}
                            </div>
                            <div className="occ-list max-h-56">
                                {matches.map((t) => (
                                    <TaskRow key={t.id} task={t} open={openTask} now={now} />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </>
    );
}

const connectors = [
    { name: 'Social', icon: InfinityIcon, color: 'text-blue-500', department: 0 },
    { name: 'Design', icon: PenTool, color: 'text-cyan-500', department: 0 },
    { name: 'Analytics', icon: ChartPie, color: 'text-orange-500', department: 0 },
    { name: 'Directory', icon: ContactRound, color: 'text-slate-500', department: 3 },
    { name: 'Files', icon: Files, color: 'text-emerald-500', department: 5 },
    { name: 'Projects', icon: Triangle, color: 'text-blue-500', department: 5 },
    { name: 'Research', icon: ScanSearch, color: 'text-slate-500', department: 3 },
    { name: 'Messages', icon: MessageCircle, color: 'text-green-500', department: 1 },
    { name: 'Automation', icon: Zap, color: 'text-amber-500', department: 3 },
    { name: 'CRM', icon: Handshake, color: 'text-green-500', department: 2 },
    { name: 'Accounting', icon: Calculator, color: 'text-cyan-500', department: 4 },
    { name: 'Payments', icon: CreditCard, color: 'text-indigo-500', department: 4 },
    { name: 'Notes', icon: Notebook, color: 'text-slate-500', department: 5 },
    { name: 'Mail', icon: Mail, color: 'text-red-500', department: 1 },
];

export function ToolIcons() {
    return (
        <span className="occ-tools">
            {connectors.map((tool) => (
                <span key={tool.name} className={'occ-icon ' + tool.color} title={tool.name}>
                    <tool.icon size="1em" strokeWidth={2.5} />
                </span>
            ))}
        </span>
    );
}

export function Connections({ select }: { select: (department: number) => void }) {
    return (
        <>
            <p className="muted mb-3">Simulated connections. Select a tool to locate its department.</p>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {connectors.map((tool) => (
                    <Button key={tool.name} variant="secondary" onClick={() => select(tool.department)}>
                        <tool.icon size={18} className={tool.color} />
                        {tool.name} · {departments[tool.department].name}
                    </Button>
                ))}
            </div>
        </>
    );
}

export function Brain({ tasks, openAgent }: { tasks: Task[]; openAgent: OpenAgent }) {
    const [current, pick] = useState(0);
    const agent = agents[current];
    const group = departments[agent.department];
    const notes = tasks.filter((t) => role(t) === role(agent) && t.status === 'Done');
    return (
        <div className="grid items-center gap-5 md:grid-cols-2">
            <svg viewBox="-215 -215 430 430" className="w-full" aria-label="Notes by department" role="group">
                {departments.map(({ name, color }, i) => {
                    const angle = (i * Math.PI) / 3;
                    const x = Math.sin(angle) * 142,
                        y = -Math.cos(angle) * 142;
                    return (
                        <g key={name}>
                            <line x2={x} y2={y} stroke={color} strokeDasharray="4 3" />
                            {agents.map((node, j) => {
                                if (node.department !== i) return null;
                                const a = (node.seat * 2 * Math.PI) / departments[i].desks.length;
                                const cx = x + Math.sin(a) * 49,
                                    cy = y - Math.cos(a) * 49;
                                return (
                                    <g key={j}>
                                        <line x1={x} y1={y} x2={cx} y2={cy} stroke={color} />
                                        <circle
                                            role="button"
                                            tabIndex={0}
                                            aria-label={role(node) + ' note'}
                                            cx={cx}
                                            cy={cy}
                                            r={12}
                                            fill={color}
                                            stroke={j === current ? 'var(--tone)' : 'var(--surface)'}
                                            strokeWidth="3"
                                            className="cursor-pointer"
                                            onClick={() => pick(j)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    pick(j);
                                                }
                                            }}
                                        >
                                            <title>{role(node)}</title>
                                        </circle>
                                    </g>
                                );
                            })}
                            <rect x={x - 34} y={y - 10} width="68" height="20" rx="4" fill="var(--surface)" />
                            <text x={x} y={y + 4} textAnchor="middle" fill="currentColor" fontSize="11">
                                {name}
                            </text>
                        </g>
                    );
                })}
                <circle r="26" fill="var(--primary)" />
                <text y="5" textAnchor="middle" fill="var(--on-primary)">
                    {agents.length}
                </text>
            </svg>
            <div className="grid gap-3">
                <Select aria-label="Desk note" value={current} onChange={(e) => pick(Number(e.target.value))}>
                    {agents.map((a, i) => (
                        <option value={i} key={role(a)}>
                            {role(a)}
                        </option>
                    ))}
                </Select>
                <span className="occ-label">{group.name} · Desk brief</span>
                <h3 className="page-title">{group.desks[agent.seat][1]}</h3>
                <p>
                    Share the findings with the {group.desks[0][0].toLowerCase()}. Record exceptions before the next
                    review.
                </p>
                <h4 className="section-title">Completed work</h4>
                {notes.length ? (
                    notes.map((t) => <p key={t.id}>{t.title}</p>)
                ) : (
                    <p className="muted">No completed tasks yet.</p>
                )}
                <Button onClick={() => openAgent(agent)}>Visit {role(agent)}</Button>
            </div>
        </div>
    );
}

export function TaskDetails({
    task,
    openAgent,
    update,
    remove,
}: {
    task: Task;
    openAgent: OpenAgent;
    update: (next: Task) => void;
    remove: () => void;
}) {
    const { department, seat, status, team } = task;
    const group = departments[department];
    function move(to: Status) {
        update({
            ...task,
            status: to,
            time: Date.now(),
            progress: to === 'Done' ? 100 : to === 'Backlog' ? 0 : Math.max(1, task.progress),
            repeat: 'Once',
        });
    }
    return (
        <div className="grid gap-4">
            <span className="occ-label">
                {group.name} · {status} · {task.progress}%
            </span>
            <h3 className="section-title [overflow-wrap:anywhere]">{task.title}</h3>
            <p>
                {new Date(task.time).toLocaleString()} · {task.repeat} · {task.model} · {task.effort}
            </p>
            <div className="flex flex-wrap gap-2">
                {(team ? group.desks.map((_, i) => i) : [seat]).map((i) => (
                    <Button variant="secondary" key={i} onClick={() => openAgent({ department, seat: i })}>
                        {group.desks[i][0]}
                    </Button>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
                {task.repeat !== 'Once' ? (
                    <Button onClick={() => move('In progress')}>Run a copy now</Button>
                ) : status === 'Done' ? (
                    <Button onClick={() => move('Backlog')}>Reopen</Button>
                ) : (
                    <>
                        {status === 'In progress' ? (
                            <Button variant="secondary" onClick={() => move('Waiting')}>
                                Pause
                            </Button>
                        ) : (
                            <Button onClick={() => move('In progress')}>
                                {status === 'Waiting' ? 'Resume' : 'Start now'}
                            </Button>
                        )}
                        <Button onClick={() => move('Done')}>Mark done</Button>
                    </>
                )}
                <Button variant="danger" className="ml-auto" onClick={remove}>
                    Delete
                </Button>
            </div>
        </div>
    );
}

export type Exchange = { name: string; question: string; reply: string };

export function AgentDesk({
    agent,
    tasks,
    now,
    history,
    send,
    open,
    assign,
}: {
    agent: Agent;
    tasks: Task[];
    now: number;
    history: Exchange[];
    send: (message: Exchange) => void;
    open: OpenTask;
    assign: (title: string) => void;
}) {
    const [question, write] = useState('');
    const name = role(agent);
    const group = departments[agent.department];
    const work = tasks.filter((t) => role(t) === name || (t.team && t.department === agent.department));
    const active = work.filter((t) => t.status === 'In progress');
    function chat() {
        if (!question.trim()) return;
        const reply = /done|complete/i.test(question)
            ? 'Completed tasks: ' + work.filter((t) => t.status === 'Done').length
            : active.length
              ? 'Working on “' + active[0].title + '” (' + active[0].progress + '%).'
              : 'No active tasks. Choose Assign to start one.';
        send({ name, question, reply });
        write('');
    }
    return (
        <div className="grid gap-4">
            <span className="occ-label">
                {group.name} · {active.length ? 'Working' : 'Available'}
            </span>
            <p>{group.desks[agent.seat][1]}</p>
            <div className="occ-list max-h-60">
                {work.map((task) => (
                    <TaskRow key={task.id} task={task} open={open} now={now} />
                ))}
            </div>
            <h3 className="section-title">Demo chat</h3>
            {history
                .filter((item) => item.name === name)
                .map(({ question, reply }, i) => (
                    <div className="[overflow-wrap:anywhere]" key={i}>
                        <p className="muted">{question}</p>
                        <p>{reply}</p>
                    </div>
                ))}
            <div className="flex flex-wrap gap-2">
                <Input
                    className="flex-1 basis-52"
                    aria-label="Message or task"
                    value={question}
                    placeholder="Ask for status or assign a task"
                    maxLength={1200}
                    onChange={(e) => write(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) chat();
                    }}
                />
                <Button variant="secondary" disabled={!question.trim()} onClick={chat}>
                    Ask
                </Button>
                <Button
                    disabled={!question.trim()}
                    onClick={() => {
                        assign(question.trim());
                        write('');
                    }}
                >
                    Assign
                </Button>
            </div>
        </div>
    );
}
