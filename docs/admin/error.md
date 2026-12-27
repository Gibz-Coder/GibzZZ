# Error page

[Page index](../README.md) · [User manual](../general/error.md)

| Entry point | Location |
| --- | --- |
| Web | `Application error responses` |
| UI | [Error.tsx](../../resources/js/pages/Error.tsx) |
| Backend | [Inertia middleware](../../src/http/middleware/handle_inertia_requests.rs) |

## Behavior

`HandleInertiaRequests::error_page` selects `Error`. This component receives `error.status` and `error.message`. It has no dedicated route, form or database writes. The web fallback returns 404. Validation errors normally appear on the originating form.

## Diagnosis

Check the failing request method and path, session state, access guard and server logs. In development, debug responses may differ. An IIS-generated 502 can occur before Inertia runs. Check the Rust listener and proxy target in that case. Keep secrets out of returned messages.

## Verification

Check a nonexistent path and a forbidden action with debug disabled in a test environment. Confirm the error code and safe message match the response.

## Shared interface

Theme accepts missing brand data on error responses and uses a neutral fallback. Card contains the status and message independently of account navigation. See the [design system](../design-system.md).
