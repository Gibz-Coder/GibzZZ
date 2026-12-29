# Page documentation

[Shared design system](design-system.md) · [Laravel Rust 0.7 deployment checklist](laravel-rust-0.7.md)

Use the developer reference to maintain the application or the user manual to complete a task. The four Administration tabs share one guide in each folder.

| Page | Developer reference | User manual |
| --- | --- | --- |
| Welcome | [Implementation](admin/welcome.md) | [Instructions](general/welcome.md) |
| Log in | [Implementation](admin/login.md) | [Instructions](general/login.md) |
| Register | [Implementation](admin/register.md) | [Instructions](general/register.md) |
| Forgot password | [Implementation](admin/forgot-password.md) | [Instructions](general/forgot-password.md) |
| Change temporary password | [Implementation](admin/reset-password.md) | [Instructions](general/reset-password.md) |
| Dashboard | [Implementation](admin/dashboard.md) | [Instructions](general/dashboard.md) |
| Operations Command Center | [Implementation](admin/operations-command-center.md) | [Instructions](general/operations-command-center.md) |
| Profile | [Implementation](admin/profile.md) | [Instructions](general/profile.md) |
| Security | [Implementation](admin/security.md) | [Instructions](general/security.md) |
| Appearance | [Implementation](admin/appearance.md) | [Instructions](general/appearance.md) |
| Administration | [Implementation](admin/administration.md) | [Instructions](general/administration.md) |
| Error page | [Implementation](admin/error.md) | [Instructions](general/error.md) |

## Developer map

[Web routes](../src/routes/web.rs) define the page and form endpoints. [Shared Inertia middleware](../src/http/middleware/handle_inertia_requests.rs) supplies branding, access permissions and status messages. The [project rules](../AGENTS.md) describe how to maintain the paired guides and table definitions.
