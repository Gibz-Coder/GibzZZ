# Changelog

## Unreleased

- Bundled SweetAlert2 locally for themed success messages and action errors. Added confirmation dialogs for assigning roles, approving or enabling accounts and rejecting password reset requests. Password entry and field errors stay in context.
- Added guidance for phones, tablets, desktops and TVs, concise labels and shared notifications. Updated the locked es-toolkit and semver dependencies after npm audit flagged older versions.

- Replaced the dashboard banner with an offline operations diagram, four interactive metric panels, detail tables, activity, alerts and connection examples. All operational readings are labeled sample data.
- Moved the dashboard title and account shortcuts into the main header and retained permission checks for Administration.

- Windows builds now produce `Laravel-Rust.exe`. Update existing server, worker and scheduled task paths when deploying this build. The package and application display names stay unchanged.

## Laravel Rust 0.7.0 upgrade and employee account management

Changes since `3cbe300`, the employee TXT seeder update.

### Employee sign-in and recovery

- Replaced emailed recovery links with employee ID lookup, a read-only employee name and verification against the hire date in the employee directory. Both recovery forms format eight digits as YYYY-MM-DD.
- Added duplicate request protection, lookup and date-check limits, and restricted access for temporary credentials. The employee verifies the hire date again when choosing a replacement password.
- Added **Approve reset** and **Reject** dialogs. Reviewers can issue an employee ID or a custom password. The ID option requires a password change. Administrators can require a change for custom passwords and set a 5–1,440 minute deadline for temporary credentials. Rejection preserves the current password. Decisions check the request timestamp to prevent stale updates.
- Replaced the duplicate manual login counter with Laravel's built-in limit for the canonical employee ID and client network. JSON clients now receive HTTP 429 when throttled. Kept the separate route limit and existing account status messages.

### Administration

- Moved directory and reset search, ordering and pagination to the database. Each view requests up to 12 records per page with its own authorization checks. Reviewers see only eligible requests.
- Added account counts to Roles & Permissions, including inactive accounts. Owners confirm their own password to create a role or edit permissions.

### Frontend and design

- Grouped Inertia pages by domain while preserving browser URLs. Separated Administration, dashboard and authentication features from shared layouts, navigation, lookup logic, branding, theme preferences, helpers and types. Removed obsolete starter artwork.
- Centralized typography, colors, sizing and 3–6px corner radii. Added shared form controls, panels, dialogs, tabs, feedback and table controls. Aligned primary actions across all six palettes and both display modes. Error pages can render when branding data is unavailable.
- Added the [design guide](docs/design-system.md) and [paired developer and user guides](docs/README.md) for all 11 pages.

### Framework, database and operations

- Pinned Laravel Rust to 0.7.0 from 0.4.0 and refreshed the Cargo lockfile. Retained SQLite, Redis and SQS features. Added locale configuration and translatable login errors with English defaults.
- Added opt-in IIS loopback proxy trust. Kept offline assets as the default. The framework now honors ASSET_URL at runtime.
- Consolidated approval, recovery and light branding fields into the original table definitions. Added a separate framework migration for five new workflow tables and scheduled recovery checks every five minutes.
- Updated agent rules for framework reviews, migration ownership, safe data transitions, shared UI, cleanup and documentation. Added optional project-local Ponytail guidance and an independent offline diagram and report reference.

### Before deploying

**Back up and compare the installed schema first.** Editing a creation migration does not change an existing table. Check the [schema transition](docs/admin/administration.md#existing-database-transition) and [deployment checklist](docs/laravel-rust-0.7.md) before migrating. Deploy the executable and frontend assets together. Review forwarded headers before enabling proxy trust and configure the scheduler separately.

### Verification

- Passed 31 Rust tests, strict release Clippy, formatting, TypeScript checks, frontend lint and the production build.
- Checked 336 combinations of page or tab, palette, display mode and screen width for overflow and control radii. Exercised role changes, reset approval and rejection, password replacement, registration lookup, mobile navigation, search and paging in an isolated browser environment.
- Rehearsed the SQLite upgrade on a copy, verified integrity and existing records after local migration, and tested repeat employee TXT imports, proxy behavior and a local translation catalog.
