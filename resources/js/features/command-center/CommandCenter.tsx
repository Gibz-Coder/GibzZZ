import { CalendarDays, Columns3, Maximize, Minimize, X } from 'lucide-react';
import { flushSync } from 'react-dom';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Modal } from '../../components/ui/Surface';
import { Button } from '../../components/ui/Button';
import { confirmAction } from '../../lib/alerts';
import { usePreference } from '../../providers/ThemeProvider';
import { Calendar } from './Calendar';
import { OfficeMap } from './OfficeMap';
import { AgentDesk, Board, Brain, Connections, TaskDetails, ToolIcons, type Exchange } from './OfficePanels';
import { TaskPanel, type NewTask } from './TaskPanel';
import { advance, role, sampleTasks, type Agent, type Task } from './office';

export type Panel = 'Calendar' | 'Company board' | 'The Brain' | 'Connections' | { agent: Agent } | { task: number };

function WindowPanel({
    title,
    close,
    children,
    wide,
}: {
    title: string;
    close: () => void;
    children: ReactNode;
    wide: boolean;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const node = dialog.current!;
        node.showModal();
        return () => node.close();
    }, []);
    return (
        <Modal
            ref={dialog}
            className={'occ-modal ' + (wide ? 'occ-wide' : '')}
            aria-labelledby="occ-title"
            onClose={close}
        >
            <div className="panel-head">
                <h2 id="occ-title">{title}</h2>
                <Button variant="secondary" aria-label="Close" onClick={() => dialog.current?.close()}>
                    <X size={16} />
                </Button>
            </div>
            <div className="p-3 md:p-5">{children}</div>
        </Modal>
    );
}

type Controls = {
    show: (panel: Panel | null) => void;
    expanded: boolean;
    toggleFullView: () => void;
};

function Clock() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(timer);
    }, []);
    return <time suppressHydrationWarning>{now.toLocaleTimeString('en-US').toLowerCase()}</time>;
}

export function CommandCenterActions({ show, expanded, toggleFullView }: Controls) {
    return (
        <div className="occ-toolbar">
            <button className="occ-connect" onClick={() => show('Connections')} aria-label="Connections">
                <span className="occ-label">
                    <i className="occ-dot" />
                    <span>Connected to</span>
                    <span className="occ-compact-label">Connections</span>
                </span>
                <ToolIcons />
            </button>
            <div className="ml-auto flex items-center gap-2">
                <button title="Company board (B)" aria-label="Company board" onClick={() => show('Company board')}>
                    <Columns3 size={14} />
                    <span>Board</span>
                </button>
                <button title="Calendar (P)" aria-label="Calendar" onClick={() => show('Calendar')}>
                    <CalendarDays size={14} />
                    <span>Calendar</span>
                </button>
                <Clock />
                <button
                    aria-label={expanded ? 'Exit full view' : 'Full view'}
                    title="Toggle full view (V)"
                    onClick={toggleFullView}
                >
                    {expanded ? <Minimize size={15} /> : <Maximize size={15} />}
                </button>
            </div>
        </div>
    );
}

export function CommandCenter({ panel, show, expanded, toggleFullView }: Controls & { panel: Panel | null }) {
    const { dark, select: mode } = usePreference();
    const [now, setNow] = useState(() => Date.now());
    const [tasks, setTasks] = useState(() => sampleTasks(now));
    const [focus, setFocus] = useState<number | null>(null);
    const [department, setDepartment] = useState(0);
    const [history, record] = useState<Exchange[]>([]);
    const [meeting, meet] = useState(false);
    const [mapKey, resetMap] = useState(0);
    const current =
        panel && typeof panel === 'object' && 'task' in panel ? tasks.find((t) => t.id === panel.task) : null;
    const agent = panel && typeof panel === 'object' && 'agent' in panel ? panel.agent : null;

    useEffect(() => {
        const timer = window.setInterval(() => {
            const time = Date.now();
            setNow(time);
            setTasks((items) => advance(items, time));
        }, 4000);
        return () => window.clearInterval(timer);
    }, []);
    useEffect(() => {
        if (!meeting) return;
        const end = window.setTimeout(() => meet(false), 8500);
        return () => window.clearTimeout(end);
    }, [meeting]);

    function select(index: number | null) {
        setFocus(index);
        if (index !== null) setDepartment(index);
        resetMap((k) => k + 1);
    }
    function add(task: NewTask) {
        setTasks((items) => [{ ...task, id: Math.max(0, ...items.map((t) => t.id)) + 1 }, ...items]);
    }
    function openTask(task: Task) {
        show({ task: task.id });
    }
    const openAgent = useCallback((agent: Agent) => show({ agent }), [show]);
    async function remove(task: Task) {
        flushSync(() => show(null));
        const confirmed = await confirmAction({
            title: 'Delete task?',
            message:
                task.repeat === 'Once'
                    ? 'This removes the sample task.'
                    : 'This stops all future runs of this routine.',
            action: 'Delete',
            danger: true,
        });
        if (confirmed) setTasks((items) => items.filter((t) => t.id !== task.id));
        else openTask(task);
    }
    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if (
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                event.repeat ||
                document.querySelector('dialog[open], .swal2-container')
            )
                return;
            if (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable]'))
                return;
            const key = event.key.toLowerCase();
            if (/^[1-6]$/.test(key)) select(Number(key) - 1);
            if (key === 'b') show('Company board');
            if (key === 'g') show('The Brain');
            if (key === 'p') show('Calendar');
            if (key === 'c') openAgent({ department, seat: 0 });
            if (key === 'd') mode(dark ? 'light' : 'dark');
            if (key === 'v') toggleFullView();
            if (key === 'x') {
                select(null);
                meet(true);
            }
            if (key === 'escape') {
                if (expanded) toggleFullView();
                else select(null);
            }
        }
        window.addEventListener('keydown', shortcut);
        return () => window.removeEventListener('keydown', shortcut);
    }, [department, expanded, dark, mode, show, toggleFullView, openAgent]);

    return (
        <div className="occ">
            <div className="occ-workspace">
                <OfficeMap
                    key={mapKey}
                    focus={focus}
                    select={select}
                    tasks={tasks}
                    openAgent={openAgent}
                    openBrain={() => show('The Brain')}
                    meeting={meeting}
                />
                <TaskPanel
                    tasks={tasks}
                    now={now}
                    focus={focus}
                    department={department}
                    change={(id) => {
                        if (focus !== null) select(id);
                        else setDepartment(id);
                    }}
                    add={add}
                    open={openTask}
                    reset={() => select(null)}
                />
            </div>
            {panel && (
                <WindowPanel
                    title={typeof panel === 'string' ? panel : agent ? role(agent) : 'Task details'}
                    wide={typeof panel === 'string'}
                    close={() => show(null)}
                >
                    {panel === 'Calendar' && (
                        <Calendar tasks={tasks} open={openTask} add={add} now={now} initial={focus} />
                    )}
                    {panel === 'Company board' && (
                        <Board tasks={tasks} openTask={openTask} openAgent={openAgent} now={now} />
                    )}
                    {panel === 'The Brain' && <Brain tasks={tasks} openAgent={openAgent} />}
                    {panel === 'Connections' && (
                        <Connections
                            select={(i) => {
                                select(i);
                                show(null);
                            }}
                        />
                    )}
                    {current && (
                        <TaskDetails
                            task={current}
                            openAgent={openAgent}
                            update={(next) => {
                                if (current.repeat !== 'Once') add(next);
                                else setTasks((items) => items.map((t) => (t.id === next.id ? next : t)));
                                show(null);
                            }}
                            remove={() => void remove(current)}
                        />
                    )}
                    {agent && (
                        <AgentDesk
                            agent={agent}
                            tasks={tasks}
                            now={now}
                            open={openTask}
                            history={history}
                            send={(entry) => record((previous) => [...previous, entry])}
                            assign={(title) =>
                                add({
                                    ...agent,
                                    title,
                                    team: false,
                                    model: 'Sonnet',
                                    effort: 'Auto',
                                    time: Date.now(),
                                    progress: 1,
                                    status: 'In progress',
                                    repeat: 'Once',
                                })
                            }
                        />
                    )}
                </WindowPanel>
            )}
        </div>
    );
}
