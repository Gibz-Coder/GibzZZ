# Welcome

[Page index](../README.md) · [User manual](../general/welcome.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /` |
| UI | [Welcome.tsx](../../resources/js/pages/Welcome.tsx) |
| Backend | [welcome.rs](../../src/http/handlers/welcome.rs) |

## Behavior

The public entry point uses `welcome::show` with an optional authenticated user. The `authenticated` prop selects Log in and Register for guests or Dashboard for an existing session.

## Branding

`HandleInertiaRequests` shares `Brand::current()`. The `brands` record with scope `app` supplies the name, subtitle, tagline, palette and assets. If the row is absent, the model supplies built-in defaults. Light assets fall back to the corresponding stored or built-in art. `components/branding/Logo.tsx` and `providers/ThemeProvider.tsx` select the artwork. This page performs no database writes.

## Verification

Check guest and signed-in links in both modes. Test missing and custom branding. See `tests/welcome.rs`.

## Shared interface

The public page uses Theme directly with the shared header, brand and primary action styles. See the [design system](../design-system.md).
