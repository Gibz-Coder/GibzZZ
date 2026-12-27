# Security

[Page index](../README.md) · [User manual](../general/security.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /settings/security` · `PUT /settings/security` |
| UI | [settings/Security.tsx](../../resources/js/pages/settings/Security.tsx) |
| Backend | [security.rs](../../src/http/handlers/security.rs) |

## Behavior

`security::edit` renders the authenticated settings form. `update` requires `current_password`, the configured password rules and matching confirmation. The PUT route allows five requests per minute.

## Session behavior

`Auth<User>::update_password` updates the password hash and refreshes the current session. Other sessions fail the password fingerprint check on their next request. The page operates on the signed-in user. The separate [temporary password flow](reset-password.md) handles restricted guest sessions.

## Verification

Run `cargo test --test security`. Check guest denial, incorrect current password, confirmation mismatch, session continuity and sign-in with the replacement.

## Shared interface

The shared [SweetAlert2 listener](../../resources/js/lib/alerts.ts) displays the server status once. Keep validation errors on the relevant fields.

Field and Button use the standard control size. Save follows the current primary color. See the [design system](../design-system.md).
