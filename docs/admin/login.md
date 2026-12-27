# Log in

[Page index](../README.md) · [User manual](../general/login.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /login` · `POST /login` · `POST /logout` |
| UI | [auth/Login.tsx](../../resources/js/pages/auth/Login.tsx) |
| Backend | [sessions.rs](../../src/http/handlers/sessions.rs) |

## Behavior

`sessions::create` renders the guest form. `store` accepts `employee_id`, `password` and optional `remember`. The legacy `email` alias is accepted. Eight digits select `users.employee_id`. A full address or unique prefix followed by @ selects an email-enabled user. Ambiguous prefixes require a full address or ID.

## Authentication decisions

The login route allows 30 requests per minute. Laravel Rust 0.7 applies a separate five-attempts-per-minute limit inside `auth.validate` per canonical employee ID and client network (IPv4 address or IPv6 /64). Knox aliases resolve before this check. A password match clears this limit. JSON requests receive 429 when throttled. Other credential errors remain 422. Use the [upgrade checklist](../laravel-rust-0.7.md) before enabling IIS forwarding. Login error strings use Laravel language keys with English fallback. Credentials are verified before revealing pending or disabled status. A valid temporary credential records a restricted session marker and redirects to [Reset password](reset-password.md) without signing the user in.

Normal login establishes the session and redirects to the intended page or dashboard. Authenticated `destroy` clears the session and Inertia history and returns to the welcome page.

## Verification

Run `cargo test --test auth`. Cover leading zeros, ambiguous prefixes, wrong passwords, inactive accounts, throttling and temporary access.

## Shared interface

The shared [SweetAlert2 listener](../../resources/js/lib/alerts.ts) displays the server status once. Keep validation errors on the relevant fields.

AuthLayout, Field, Checkbox and Submit share the spacious control size and theme. See the [design system](../design-system.md).
