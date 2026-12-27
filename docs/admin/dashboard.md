# Dashboard

[Page index](../README.md) · [User manual](../general/dashboard.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /dashboard` |
| UI | [dashboard/Index.tsx](../../resources/js/pages/dashboard/Index.tsx) |
| Backend | [dashboard.rs](../../src/http/handlers/dashboard.rs) |

## Behavior

`dashboard::show` is the authenticated home route. It passes the current user's name, employee ID and email. Shared Inertia props supply the brand and role access. The page reads `users`, `roles` and `brands` through the session and shared middleware. It owns no separate table.

## Navigation

`layouts/AppLayout.tsx` and its `partials/` components manage the account menu, mobile navigation and `sidebar-collapsed` browser preference. `usePlatform` controls the Administration link. Handlers independently enforce permissions. The application wordmark links to the public welcome route.

## Verification

Check guest redirects in `tests/auth.rs` and permissions in `tests/administration.rs`. Refresh after collapsing the sidebar and check mobile navigation.

## Shared interface

Quick links use the shared panel style. AppLayout supplies responsive padding and the mobile navigation drawer. See the [design system](../design-system.md).
