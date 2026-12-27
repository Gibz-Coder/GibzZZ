# Change temporary password

[Page index](../README.md) · [User manual](../general/reset-password.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /reset-password` · `POST /reset-password` |
| UI | [auth/ResetPassword.tsx](../../resources/js/pages/auth/ResetPassword.tsx) |
| Backend | [passwords.rs](../../src/http/handlers/passwords.rs) |

## Behavior

This guest-only step follows `sessions::store`. The session key `password_change` holds a user ID and the approval timestamp. `passwords::edit` redirects to login when this proof is absent or stale. The account must be active, approved and marked `must_change_password`.

## Save conditions

`valid_approval` compares the current time with `reset_approved_at` plus `reset_window_minutes`. `update` rechecks proof and the employee hire date, validates a confirmed password and rejects the employee ID and current password. The POST limit is five per minute.

The write matches the current approval timestamp and change flag. It hashes the replacement, clears both reset timestamps and the flag, forgets the session marker, then returns to login. A stale update cannot consume another approval.

## Verification

Test unauthenticated shortcuts, repeated temporary password, expiry and final sign-in in `tests/auth.rs`. Check configured deadlines in `tests/administration.rs`.

## Shared interface

The forced change form uses the same spacious Field and Submit controls as sign-in. See the [design system](../design-system.md).
