# Operations Command Center

[Page index](../README.md) · [User manual](../general/operations-command-center.md)

## Route and ownership

[Web routes](../../src/routes/web.rs) register `GET /operations-command-center` in the same authenticated group as [Dashboard](dashboard.md). Guests go to `/login`. Any signed-in member may view this demo. The [handler](../../src/http/handlers/operations_command_center.rs) accepts no page inputs and passes only the current user's name, employee ID and email to [dashboard/OperationsCommandCenter](../../resources/js/pages/dashboard/OperationsCommandCenter.tsx). Shared middleware supplies branding and permissions. [Sidebar](../../resources/js/layouts/partials/Sidebar.tsx) uses the component name to highlight **Operations CC**. The page title remains **Operations Command Center**.

The office is an independent client-side simulation. No other repository, credentials, remote fonts, connector service, agent runtime, background worker or migration is required. No endpoint accepts office data. Tasks, chat, routines and selection live in React memory and reset on unmount. The shared sidebar and theme retain their normal browser preferences. Keep **Sample data** visible.

## Implementation

- [CommandCenter](../../resources/js/features/command-center/CommandCenter.tsx) exports the office workspace and the actions for the main header. The page shares selection of a dialog and full view between them. The clock refreshes once a second independently of the simulation. The workspace handles keyboard shortcuts and dialogs. It releases timers and listeners on unmount. [Scoped styles](../../resources/css/command-center.css) follow the available content width, including sidebar changes.
- [OfficeArt](../../resources/js/features/command-center/OfficeArt.tsx) draws the SVG scene. [OfficeMap](../../resources/js/features/command-center/OfficeMap.tsx) controls focus, zoom, drag and the summary cards. Desk order follows the definition in [office.ts](../../resources/js/features/command-center/office.ts). When changing desk counts, update seating and check every hit target.
- [TaskPanel](../../resources/js/features/command-center/TaskPanel.tsx) filters the in-memory sample set by status, department and search. The composer accepts up to 1,200 characters. Empty descriptions, invalid times, past schedules and weekend starts for weekday routines show inline errors. A description matching a desk label can route to that desk. Otherwise the lead takes the task. Model and effort are metadata. Team tasks also appear at the other desks in the department.
- [Calendar](../../resources/js/features/command-center/Calendar.tsx) projects upcoming occurrences in browser local time. Each four-second simulation step advances active tasks and checks for due work. Queued tasks start when their desk is free. A due routine generates a single run and moves forward to its next future date. Timers can slow in background tabs.
- [OfficePanels](../../resources/js/features/command-center/OfficePanels.tsx) provides the board, task details, desk status chat, note graph and simulated connections. The shared confirmation opens after the task dialog closes. Cancel or Escape restores the task. Confirm removes the task or future routine from this view.

## Verification

Run `cargo test --locked --test auth` for guest and member boundaries and `node --test tests/command-center.test.mjs` for sample counts, progression and scheduling. Run the frontend checks and build from the [project guide](../../AGENTS.md).

On an isolated account, follow both sidebar links and use Back. Check that only one link is active. Try a department, a desk, **Reset view**, a long team task, pause and resume, deletion with Cancel and Escape, and a daily task on two adjacent calendar days. Verify that reloading restores the samples. Check the board and notes by keyboard, mobile navigation, both sidebar widths and [theme and viewport coverage](../design-system.md#verification).
