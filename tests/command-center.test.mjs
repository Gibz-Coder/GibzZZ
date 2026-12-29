import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, agents, dayKey, nextRun, role, sampleTasks } from '../resources/js/features/command-center/office.ts';

const start = new Date(2026, 0, 30, 14, 30).getTime();
const tasks = sampleTasks(start);

test('the office starts with one active task per desk and consistent counts', () => {
    const active = tasks.filter((task) => task.status === 'In progress');
    assert.equal(agents.length, 35);
    assert.equal(active.length, agents.length);
    assert.deepEqual(new Set(active.map(role)), new Set(agents.map(role)));
    assert.equal(tasks.filter((task) => task.status === 'Backlog').length, 32);
    assert.equal(tasks.filter((task) => task.status === 'Done').length, 41);
    assert.equal(new Set(tasks.map((task) => task.id)).size, 108);
});

test('finishing a task frees its desk for one queued task and leaves paused work alone', () => {
    const active = { ...tasks[0], status: 'In progress', progress: 99 };
    const waiting = { ...active, id: 202, status: 'Waiting' };
    const queued = { ...active, id: 203, status: 'Backlog', progress: 0 };
    const later = { ...queued, id: 204 };
    const result = advance([active, waiting, queued, later], start);
    assert.deepEqual(
        result.map((task) => task.status),
        ['Done', 'Waiting', 'In progress', 'Backlog'],
    );
    assert.equal(result[0].progress, 100);
    assert.deepEqual(result[1], waiting);
});

test('one-time work starts once while a weekday routine retains its next local time', () => {
    const scheduled = { ...tasks[0], time: start, status: 'Scheduled', progress: 0 };
    assert.deepEqual(advance([scheduled], start - 1), [scheduled]);
    const once = advance([scheduled], start);
    assert.equal(once.length, 1);
    assert.equal(once[0].id, scheduled.id);
    assert.equal(once[0].status, 'In progress');
    const routine = { ...scheduled, repeat: 'Weekdays' };
    const [run, next] = advance([routine], start);
    assert.notEqual(run.id, routine.id);
    assert.equal(run.repeat, 'Once');
    assert.equal(next.time, new Date(2026, 1, 2, 14, 30).getTime());
    assert.equal(advance([run, next], start + 1000).length, 2);
});

test('repeat dates cross month and year boundaries without overflowing February', () => {
    assert.equal(dayKey(nextRun(start, 'Monthly')), '2026-02-28');
    assert.equal(dayKey(nextRun(start, 'Weekly')), '2026-02-06');
    assert.equal(dayKey(nextRun(new Date(2026, 11, 31).getTime(), 'Daily')), '2027-01-01');
});
