import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox, Input } from '../../components/ui/Controls';
import { Composer, DepartmentPicker, TaskRow, type NewTask } from './TaskPanel';
import { dayKey, departments, nextRun, type Task } from './office';

function offset(date: Date, days: number) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function occurrences(tasks: Task[], start: Date, end: Date) {
    const days = new Map<string, Task[]>();
    for (const task of tasks) {
        for (let time = task.time; time < end.getTime(); time = nextRun(time, task.repeat)) {
            if (time >= start.getTime()) {
                const key = dayKey(time);
                const entries = days.get(key) ?? [];
                entries.push({ ...task, time });
                days.set(key, entries);
            }
            if (task.repeat === 'Once') break;
        }
    }
    return days;
}

export function Calendar({
    tasks,
    add,
    open,
    now,
    initial,
}: {
    tasks: Task[];
    add: (task: NewTask) => void;
    open: (task: Task) => void;
    now: number;
    initial: number | null;
}) {
    const [date, pick] = useState(() => new Date(now));
    const [week, setWeek] = useState(false);
    const [department, change] = useState(initial ?? -1);
    const [target, setTarget] = useState(initial ?? 0);
    const [search, find] = useState('');
    const [routines, showRoutines] = useState(true);
    const [done, showDone] = useState(true);
    const first = week ? date : new Date(date.getFullYear(), date.getMonth(), 1);
    const start = offset(first, -first.getDay());
    const length = week ? 7 : 42;
    const visible = tasks.filter(
        (t) =>
            (department === -1 || department === t.department) &&
            (routines || t.repeat === 'Once') &&
            (done || t.status !== 'Done') &&
            t.title.toLowerCase().includes(search.toLowerCase()),
    );
    const days = occurrences(visible, start, offset(start, length));
    const selected = dayKey(date.getTime());
    function move(direction: number) {
        pick(week ? offset(date, direction * 7) : new Date(date.getFullYear(), date.getMonth() + direction, 1));
    }
    return (
        <div className="occ-calendar compact">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" aria-label="Previous" onClick={() => move(-1)}>
                        <ChevronLeft size={16} />
                    </Button>
                    <h3 className="section-title">
                        {date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </h3>
                    <Button variant="secondary" aria-label="Next" onClick={() => move(1)}>
                        <ChevronRight size={16} />
                    </Button>
                    <Button variant="secondary" onClick={() => pick(new Date(now))}>
                        Today
                    </Button>
                    {['Month', 'Week'].map((label, i) => (
                        <Button
                            key={label}
                            variant={week === !!i ? 'primary' : 'secondary'}
                            aria-pressed={week === !!i}
                            onClick={() => setWeek(!!i)}
                        >
                            {label}
                        </Button>
                    ))}
                </div>
                <div className="my-3 flex flex-wrap items-center gap-3">
                    <div>
                        <DepartmentPicker
                            value={department}
                            change={(id) => {
                                change(id);
                                if (id >= 0) setTarget(id);
                            }}
                            whole
                        />
                    </div>
                    <Input
                        aria-label="Find in calendar"
                        type="search"
                        placeholder="Find tasks"
                        className="flex-1 basis-32"
                        value={search}
                        onChange={(e) => find(e.target.value)}
                    />
                    <label className="flex items-center gap-1">
                        <Checkbox checked={routines} onChange={() => showRoutines(!routines)} />
                        Routines
                    </label>
                    <label className="flex items-center gap-1">
                        <Checkbox checked={done} onChange={() => showDone(!done)} />
                        Done
                    </label>
                </div>
                <div className="occ-days">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <span key={day}>{day}</span>
                    ))}
                    {Array.from({ length }, (_, i) => {
                        const day = offset(start, i);
                        const key = dayKey(day.getTime());
                        const items = days.get(key) ?? [];
                        return (
                            <button
                                key={key}
                                aria-label={key + ', ' + items.length + ' tasks'}
                                aria-pressed={key === selected}
                                className={day.getMonth() !== date.getMonth() ? 'muted' : ''}
                                onClick={() => pick(day)}
                            >
                                <b>{day.getDate()}</b>
                                {items.length > 0 && <small>{items.length}</small>}
                                {items.slice(0, week ? 10 : 2).map((task) => (
                                    <span key={task.id} style={{ borderColor: departments[task.department].color }}>
                                        {task.title}
                                    </span>
                                ))}
                            </button>
                        );
                    })}
                </div>
            </div>
            <div className="grid min-w-0 content-start gap-2">
                <h3 className="section-title">
                    {date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </h3>
                {selected >= dayKey(now) && (
                    <Composer
                        key={selected}
                        department={target}
                        change={setTarget}
                        date={selected}
                        add={(task) => {
                            add(task);
                            pick(new Date(task.time));
                            change(-1);
                            find('');
                            showRoutines(true);
                        }}
                    />
                )}
                <div className="occ-list max-h-96" key={'list-' + selected}>
                    {(days.get(selected) ?? []).map((task) => (
                        <TaskRow task={task} key={task.id} open={open} now={now} />
                    ))}
                    {!days.get(selected) && <p className="muted">No tasks on this day.</p>}
                </div>
            </div>
        </div>
    );
}
