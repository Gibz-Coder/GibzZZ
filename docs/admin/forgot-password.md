# Forgot password

[Page index](../README.md) · [User manual](../general/forgot-password.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /forgot-password` · `GET /forgot-password/employees/{id}` · `POST /forgot-password` |
| UI | [auth/ForgotPassword.tsx](../../resources/js/pages/auth/ForgotPassword.tsx) |
| Backend | [passwords.rs](../../src/http/handlers/passwords.rs) |

## Behavior

Guest lookup `passwords::show` returns only an active, approved account's name from `users`. The browser cancels stale lookups. The hire date is never returned by this endpoint.

## Request lifecycle

`store` verifies the ID again and compares `date_hired` with the ISO date from `employees` using the employee ID. Missing or mismatched dates stop submission. The shared input in `components/ui/Field.tsx` formats digits on both recovery pages.

A conditional update sets `users.reset_requested_at` only when no request is pending. A current temporary approval blocks another request. The password stays unchanged. No reset email is sent. [Administration](administration.md) reviews the request.

Limits per minute are ten lookups, five submissions and a separate five date checks per ID.

## Verification

Check inactive accounts, missing dates, duplicate requests and success redirects in `tests/auth.rs`. Verify pasted and typed dates on mobile.

## Shared interface

AuthLayout supplies the theme and status alert. Field formats the date and Input shows the read-only employee name. See the [design system](../design-system.md).
