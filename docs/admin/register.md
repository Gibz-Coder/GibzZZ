# Register

[Page index](../README.md) · [User manual](../general/register.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /register` · `GET /register/employees/{id}` · `POST /register` |
| UI | [auth/Register.tsx](../../resources/js/pages/auth/Register.tsx) |
| Backend | [registrations.rs](../../src/http/handlers/registrations.rs) |

## Behavior

Guest lookup `registrations::show` accepts eight digits. It checks `users` first, then `employees`, returning registered, unavailable or available. Only an available result includes the directory name. The lookup limit is 15 requests per minute.

## Account creation

`store` validates the unique ID, optional unique email and confirmed password. The UI expands a short Knox ID before submission. The server reloads the employee row to source name, gender, department and process. It hashes the password, sets `login_method` to `id` or `id,email` and creates an inactive user with `pending_approval=true`. The POST limit is five per minute.

The [directory import](../../database/seeders/README.md) populates employees. [Administration](administration.md) handles approval.

## Verification

Check duplicate and unknown IDs, spoofed names, optional email, password confirmation and pending login in `tests/auth.rs`.

## Shared interface

The employee name uses the shared read-only Input. Field groups the Knox suffix with the editable part. See the [design system](../design-system.md).
