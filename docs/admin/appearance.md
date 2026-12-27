# Appearance

[Page index](../README.md) · [User manual](../general/appearance.md)

| Entry point | Location |
| --- | --- |
| Web | `GET /settings/appearance` |
| UI | [settings/Appearance.tsx](../../resources/js/pages/settings/Appearance.tsx) |
| Backend | [appearance.rs](../../src/http/handlers/appearance.rs) |

## Behavior

`appearance::edit` requires a session and renders `SettingsLayout`. `providers/ThemeProvider.tsx` reads and writes the browser keys `appearance` and `color-theme`. System mode follows the device color preference. Personal preference changes make no application write request.

## Inheritance

An empty personal palette falls back to `brands.palette`. Explicit `default` selects the neutral palette. Removing the override restores inheritance. [Administration](administration.md) changes the platform setting. Mode also determines which logo and cover are used.

## Verification

Check the protected route in `tests/security.rs`. Verify persistence after refresh, system-mode changes, both asset variants and the distinction between neutral and inherited colors.

## Shared interface

ThemeControls uses shared focus, selected state and radius styles. Verify primary actions on Profile and Security after switching palettes. See the [design system](../design-system.md).
