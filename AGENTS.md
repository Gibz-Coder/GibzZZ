# Laravel for Rust Application

This is a full-stack Laravel for Rust application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models and factories.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — Database migrations.
- `resources/js/pages/` — Inertia React page components.
- `docs/admin/` — Developer reference for each page.
- `docs/general/` — End-user manual for each page.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Required frontend architecture

- Keep one Inertia entry component per page under `resources/js/pages/`. Group related pages by domain. Keep pages focused on composition, navigation and props. When moving pages, update Rust render names, navigation state, tests and documentation together. Preserve URLs unless a route change is requested.
- Keep one folder per business module in `resources/js/features/`. Co-locate module-specific forms, dialogs, hooks and types there. Keep simple page-only markup inline until extraction has a clear purpose.
- Reuse shared controls in `components/ui/`, table controls in `components/tables/` and brand elements in `components/branding/`. Keep navigation in `layouts/` and its partials. Share cross-module hooks, helpers and types through `hooks/`, `lib/` and `types/`. Create abstractions only for concrete needs.
- Centralize appearance in `providers/ThemeProvider.tsx`, brand asset helpers and shared CSS. Preserve compact spacing, small nonzero radii, responsive navigation, keyboard access, light and dark palettes and offline assets.
- For growing collections, authorize each read and mutation on the server. Filter, search, sort deterministically and paginate in the database. Return only the fields needed for the current view. Test permission boundaries and page transitions.

- After each refactor, check imports, dynamic loading, routes and documentation for references. Remove confirmed unused components, obsolete files and empty folders left by the change. Preserve unrelated work and intentional placeholders. Run frontend checks and a production build after cleanup.

## Required design system for every page

- Read [the design guide](docs/design-system.md) before UI work. Follow the existing Inertia page and feature structure. Use AppLayout, SettingsLayout or AuthLayout. Wrap standalone and error pages in Theme and tolerate missing shared props on errors.
- Start with shared components in `resources/js/components/ui`, `tables` and `branding`. Use the shared page header, panels, buttons, inputs, tabs, dialogs, status feedback, tables, search and pagination. Extend shared variants for recurring needs. Keep native semantics, labels, keyboard focus, tab order and disabled states.
- Use the offline [SweetAlert2 helpers](resources/js/lib/alerts.ts) for application-wide notifications and simple confirmations on every current and future page. Await `confirmAction` before submitting, leave Cancel focused and use the danger variant for destructive decisions. Prefer a single server `status` success message. Use `notify` or `showErrors` for other action feedback. Keep validation next to fields, retry controls in context and multi-field or password forms in the shared Modal. Never inject HTML, display secrets, stack dialogs, use native browser alerts or load alert assets from a CDN. Test cancel, Escape, focus return, repeat submissions and theme contrast.
- Use Tailwind for responsive layout and shared CSS tokens for typography, spacing, controls, surfaces, borders and color. Avoid page-specific hex colors, black/white action overrides and duplicate styles. Keep semantic status colors stable across palettes and pair color with text.
- Use small nonzero corner radii throughout. Use 3px for small details, 4px for controls and 6px for cards and dialogs. Avoid square controls, large radii and pill shapes. Preserve intrinsic shapes such as radio indicators, artwork and icons.
- Make every new or modified page, layout and component adapt to phones, tablets, desktops and large screens including TVs. Reflow content to fit the available space. Keep text and charts readable at viewing distance, controls reachable by touch and keyboard, and focus visible. Never rely on hover alone. Keep horizontal scrolling inside wide tables.
- Use concise, self-contained titles and labels. Omit persistent subtitles, descriptions and helper text by default. Make descriptions optional in shared components. Keep essential formats, units, warnings, accessibility labels and validation feedback. Put optional explanations in accessible on-demand help or the user manual.
- Support Default, Blue, Teal, Violet, Amber and Rose in both modes and respect System. Preserve offline operation. Verify affected screens at phone, tablet, desktop and TV widths using the [design guide checklist](docs/design-system.md#verification). Exercise all palettes and both modes for shared changes. Run type checking, formatting, lint and the production build. Record gaps honestly.
- Document new shared patterns in the design guide and update the affected page guides. For requested page diagrams, development references and reports use the offline archify-reference guidance. Omit generator footer URLs while retaining required license notices.

## Required database workflow throughout development

- Keep one canonical migration per database table. Search `database/migrations/` for the table definition before changing the schema. Edit its original creation migration for every column, index, constraint, default or relationship change. Never create a second migration for the same table.
- Create a migration only for a genuinely new table. Existing grouped migrations and framework table macros remain the single source for the tables they create. Pages may share tables. Do not create a duplicate table for each page.
- Updating an applied migration does not replay it. For an authorized local rebuild, back up the database consistently, validate the backup, rehearse on a copy, then rebuild only the affected table in a transaction where supported. Restore rows by named columns and preserve IDs, hashes, relationships, indexes and sequence values. Verify data, foreign keys, integrity and migration status before accepting the change. Keep backups and private data outside version control.
- Never reset a populated database with `migrate:fresh`. For existing installations, document the required schema transition, backup and recovery steps in the affected developer guide. Keep deployed databases untouched unless explicitly authorized. Verify both a clean installation and the existing-data transition.

## Required page documentation

- Every page in `resources/js/pages/` has exactly one Markdown file in `docs/admin/` and one matching file in `docs/general/`. Use the same lower-case kebab-case filename in both folders. Keep tabs, dialogs and page actions in sections of their parent page. See [the page index](docs/README.md).
- Create or update both guides in the same change as any page, route, permission, validation, workflow or data change affecting that page. Keep the page index, cross-links and filenames in sync when adding, renaming or removing pages.
- Developer guides explain purpose, UI source, backend handlers, routes and methods, access checks, inputs, data ownership, side effects, errors and verification. End-user guides explain who can access the page, where to find it, what to enter, the expected result and how to recover from common problems. Use the actual UI labels and fictional examples. Never include live credentials or employee data.
- Before finishing, compare the guides to the implementation, check that every page has both files, and verify relative links.

## Commands

- Keep the Cargo binary target named `Laravel-Rust` in `Cargo.toml`, independent of package and display names. Windows debug and release builds must produce `Laravel-Rust.exe`. Use `cargo build --release --locked` and package only `target/release/Laravel-Rust.exe` as the application executable. Use the same filename in deployment guides, worker commands and scheduled tasks.

- Run tests: `cargo test` (filter by name, e.g. `cargo test posts`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`), or `cargo run -- <command>` if the `laravel` CLI is not installed
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## Required Laravel for Rust documentation review

- Before implementing or refactoring a framework feature, use the `writing-laravel-rust-apps` skill. Confirm the resolved version with `cargo pkgid --locked laravel-rust`, check enabled features in `Cargo.toml`, and read the relevant bundled Markdown using `node .agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs`. Never infer APIs from Laravel PHP or other Rust frameworks.
- Check the [published stable version](https://crates.io/crates/laravel-rust) and compare relevant [official framework documentation](https://github.com/laravel/rust-framework) at that release tag with the installed docs. Read the intervening sections of `docs/upgrade.md` for changed defaults and compatibility issues. Treat unreleased branch content as provisional. If offline, use the bundled docs and disclose that current release information could not be verified.
- Look for built-in functionality that can simplify the requested work. Verify it against existing code, permissions, SQLite, offline assets and IIS deployment where relevant. Use compatible APIs within the requested scope. Flag useful upgrade-only features separately with their version, source and any migration or testing needs.
- A documentation review does not authorize dependency updates or unrelated behavior changes. For an authorized upgrade, use `upgrading-laravel-rust`, review each intervening release in order, and verify the affected workflows with tests.

## Conventions

- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

- `ponytail` — Optional project-local simplification guidance when explicitly requested.
- `archify-reference` — Project-local offline guide for diagrams, report illustrations and development references.

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, the single-migration workflow above, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.
