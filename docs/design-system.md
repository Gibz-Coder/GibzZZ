# Shared design system

[Page documentation](README.md)

## Building a page

Choose the appropriate layout and leave navigation, brand assets, page padding and color preference to it. The main layout uses 16px horizontal padding on small screens and 24px on desktop. Use Tailwind grid and flex utilities for content placement. Let lengthy text wrap. Limit horizontal scrolling to wide data tables.

| Need | Shared implementation |
| --- | --- |
| Screen title and description | [PageHeader, Card and Modal](../resources/js/components/ui/Surface.tsx) |
| Submit or cancel | [Button](../resources/js/components/ui/Button.tsx) defaults to a non-submitting button. Specify type submit for form actions. Use secondary for cancel and danger for destructive actions. |
| Text and passwords | [Field](../resources/js/components/ui/Field.tsx) connects labels, validation, password reveal and date formatting. |
| Other controls | [Input, Checkbox and Select](../resources/js/components/ui/Controls.tsx) preserve native form attributes. |
| Switch panels | [Tabs](../resources/js/components/ui/Tabs.tsx) takes visible items and a selection callback. Authorize data on the server. |
| Status and feedback | [Badge and Alert](../resources/js/components/ui/Feedback.tsx) use success, warning, danger or info with meaningful text. |
| Data lists | [DataTable](../resources/js/components/tables/DataTable.tsx) provides a labeled table with a scrolling wrapper. Supply table headers and rows. Use SearchInput and Pagination with server-side filtering. |

Use native dialog methods with Modal, give it an accessible name and support Escape and cancel. Keep the account drawer separate. Use Inertia links for navigation, with the shared primary or secondary class when presented as actions.

Use the optional `header` prop of [AppLayout](../resources/js/layouts/AppLayout.tsx) for a page-specific badge and actions. Keep a single page title. Let shortcuts wrap on small screens and preserve the shared divider and theme toggle.

## Tokens and themes

[Tokens](../resources/css/tokens.css) define 3px details, 4px controls and 6px panels. Default controls are 36px, compact groups 32px and spacious authentication forms 40px. These are minimum heights so text can wrap. Buttons also accept a size override. Body text uses 14px, compact and table text 13px, table headers 11px, page headings 20px and section headings 16px at normal browser settings.

[ThemeProvider](../resources/js/providers/ThemeProvider.tsx) chooses the personal or platform palette and mode. [Brand assets](../resources/js/lib/brandAssets.ts) define the palette pairs. [Themes](../resources/css/themes.css) derive canvas, surface, foreground, muted, primary, on-primary, border and semantic status colors. [Components](../resources/css/components.css) apply them. Change these shared sources before adding local exceptions.

## Verification

Check all six palettes in light and dark mode at mobile and desktop widths. Verify System follows the device. Check focus, error and empty states, read-only inputs, long labels, active navigation, scrolling, dialogs and form submission. Check an error response with missing shared props. Test the compiled site without remote assets. Use synthetic accounts in an isolated database.
