# Administration

[Page index](../README.md) · [User manual](../general/administration.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /administration` |
| UI | [administration/Index.tsx](../../resources/js/pages/administration/Index.tsx) |
| Backend | [administration.rs](../../src/http/handlers/administration.rs) |

## Behavior

`administration::index` checks `User::access` in `src/models/role.rs`. Without branding, directory or reset rights it returns 403. The page receives the current user and role choices for owners. Opening a directory tab triggers a separate authorized GET request through [useDirectory](../../resources/js/features/administration/useDirectory.ts).

- `GET /administration/directory/users` requires directory access. It searches employee ID, name, email and role.
- `GET /administration/directory/resets` requires reset access. It lists active, approved accounts with a request, excludes the reviewer and restricts owner requests to other owners. It omits email from search and returns a null email.
- Both accept `search` (up to 100 characters) and `page` (starting at 1). The database orders by name then user ID. Responses include `members` (up to 12), `total` and `pages`. Search waits 250 ms after typing. After a successful change the table reloads and moves back if the last page emptied.

Mutations enforce access on the server.

## System Settings

`PUT /administration/branding` calls `branding::update` with branding access. `resources/js/features/administration/Branding.tsx` prepares four image variants. The server checks allowed asset paths or WebP data URL structure, the six palette names and text limits of 32, 64 and 96 characters for name, subtitle and tagline. It upserts the `brands` record with scope `app`.

## Users

Directory access permits viewing. Owner-only `PUT /administration/users/{id}/approval` sets active and clears pending approval. `PUT /administration/users/{id}` assigns a non-owner role to a non-owner account. Member maps to a null `users.role_id`. Here `{id}` is the user row ID, distinct from the employee ID.

## Roles & Permissions

Owner-only `POST /administration/roles` validates a name up to 32 characters and writes `roles.branding`, `directory` and `resets`. The owner submits their own password in `password`. The handler verifies it with `auth.confirm_password` before writing. A separate five-per-minute route limit covers these submissions. The editing flag distinguishes creation from changes. The owner receives `role_counts` with related account counts from `Role::users` and separate Owner and Member totals. Counts include inactive accounts. Other users receive no counts. Owner and Member are reserved. The owner role ID is 1.

## Password Reset

`resources/js/features/administration/ResetApproval.tsx` sends decisions to `/administration/resets/{id}`. Both methods share a five-per-minute limit. A reviewer needs reset access, cannot review their own request and must be an owner to review another owner. The queue uses `users.reset_requested_at`. Decisions use the displayed timestamp to detect stale requests.

- `POST` accepts `custom`, a confirmed password when custom, `require_change`, `minutes` and the request timestamp. A conditional update replaces the hash and clears the pending timestamp. The ID option always requires change. Temporary approvals record `reset_approved_at` and a 5–1,440 minute window. A custom password without mandatory change permits ordinary login.
- `DELETE` requires `requested_at` and clears only the matching pending request. It leaves the password and account flags unchanged.

## Existing database transition

The [users migration](../../database/migrations/0001_01_01_000000_create_users_table.rs) also creates roles. The [branding migration](../../database/migrations/2026_12_19_223256_create_administration_tables.rs) includes both light variants. Previously applied creation migrations do not replay.

Before upgrading an older installation, stop writers and make a verified backup of the database and matching configuration. Rehearse on a copy. Compare the live schema to a fresh build. Preserve existing approval flags and reset timestamps. For missing fields, reconcile inactive accounts before deciding pending versus disabled, use null reset timestamps, a 30-minute window and nullable light assets. Restore by column name, preserving IDs, hashes, role references and sequences. Verify row contents, indexes, integrity and foreign keys. If verification fails, keep writers stopped and restore the matching backup before restarting.

## Verification

Run `cargo test --test administration` and `cargo test --test auth`. Exercise permission boundaries, stale decisions, cancellation, rejection, both password modes and expiry.

## Shared interface

The compact container supplies 32px controls. SweetAlert2 confirms role assignments, account approvals, enabling and reset rejection. Cancellation sends no request. Rejection submits the original timestamp with DELETE. Approval options stay in Modal. The shared status listener shows successful changes. Account action failures use error notifications, while password validation stays inline. See the [design system](../design-system.md).
