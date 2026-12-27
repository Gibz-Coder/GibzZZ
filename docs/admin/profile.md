# Profile

[Page index](../README.md) · [User manual](../general/profile.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /settings/profile` · `PATCH /settings/profile` · `DELETE /settings/profile` |
| UI | [settings/Profile.tsx](../../resources/js/pages/settings/Profile.tsx) |
| Backend | [profile.rs](../../src/http/handlers/profile.rs) |

## Behavior

`profile::edit` supplies the signed-in user's profile. `update` validates a required name and optional unique lowercase email, excluding the current account from uniqueness checks. An email change requires the current password. Saving sets `users.login_method` to `id,email` or `id` as appropriate. The employee directory stays separate.

## Deletion

`destroy` checks the password and blocks owners, logs out, deletes the current user and clears Inertia history. The destination is the welcome page. The update and deletion limits are ten and five requests per minute respectively.

## Verification

Run `cargo test --test profile`. Include name-only changes, duplicate email, removing an email, owner protection and logout after deletion.

## Shared interface

The shared [SweetAlert2 listener](../../resources/js/lib/alerts.ts) displays the server status once. Keep validation errors on the relevant fields.

Use the standard Button for Save and the danger variant for deletion. Modal keeps native dialog focus and cancellation. See the [design system](../design-system.md).
