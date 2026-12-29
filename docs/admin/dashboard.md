# Dashboard

[Page index](../README.md) · [User manual](../general/dashboard.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /dashboard` |
| UI | [dashboard/Index.tsx](../../resources/js/pages/dashboard/Index.tsx) |
| Backend | [dashboard.rs](../../src/http/handlers/dashboard.rs) |

## Behavior

`dashboard::show` is the authenticated home route. It passes the current user's name, employee ID and email. Shared Inertia props supply the brand and role access. The page reads `users`, `roles` and `brands` through the session and shared middleware. It owns no separate table.

## Dashboard Operational Overview

- The [dashboard module](../../resources/js/features/dashboard/) uses static sample data for a single illustrative day. [operations.ts](../../resources/js/features/dashboard/operations.ts) defines the four areas, metric tiles, ordered time series and breakdowns. [StatusPanels](../../resources/js/features/dashboard/StatusPanels.tsx) holds fictional activity, alerts and connections. The dashboard sends no monitoring requests, checks no equipment and makes no database changes. Keep **Sample data** visible until authorized data sources replace all examples.
- [OperationsCore](../../resources/js/features/dashboard/OperationsCore.tsx) draws the circuit locally with SVG. The four HTML buttons and **View details** select the same area and open [AreaDetails](../../resources/js/features/dashboard/AreaPanel.tsx). The center uses the shared theme logo and wordmark and links to `/`. The welcome page retains its cover banner.
- [Charts](../../resources/js/features/dashboard/Charts.tsx) plots hourly output and targets in thousands of pieces. Attainment is output divided by target, expressed as a percentage. The other areas use percentages sampled at three-hour intervals. Machine counts determine the running share. Defects and shifts use percentage shares. Detail tables expose the readings without requiring a pointer.
- [Dashboard CSS](../../resources/css/dashboard.css) uses container widths to switch between three, two and one column. The circuit respects reduced motion. The [design system](../design-system.md) supplies theme tokens and the shared panel, dialog, badge and table styles.

## Navigation and verification

The [sidebar](../../resources/js/layouts/partials/Sidebar.tsx) distinguishes the home dashboard and [Operations CC](operations-command-center.md) by their Inertia component names. Signing in with no intended URL still opens `/dashboard`.

[AppLayout](../../resources/js/layouts/AppLayout.tsx) accepts optional header content. [QuickLinks](../../resources/js/features/dashboard/QuickLinks.tsx) uses `usePlatform` to show Administration only with access. Server handlers independently enforce permissions. Sidebar preferences and personal settings keep their existing behavior.

Check guest redirects in `tests/auth.rs` and permissions in `tests/administration.rs`. Check both sidebar states and mobile widths, all palettes, both modes and keyboard focus on close. Open each node and verify the same rows as the panel action. Expand and collapse both feeds and confirm the center link returns to Welcome. Reloading clears the selected area and expanded feeds.
