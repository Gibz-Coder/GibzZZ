# Shared design system

[Page documentation](README.md)

## Building a page

Choose the appropriate layout and leave navigation, brand assets, page padding and color preference to it. The main layout uses 16px horizontal padding on small screens and 24px on desktop. Use Tailwind grid and flex utilities for content placement. Let lengthy text wrap. Limit horizontal scrolling to wide data tables.

| Need | Shared implementation |
| --- | --- |
| Screen title and panels | [PageHeader, Card and Modal](../resources/js/components/ui/Surface.tsx) |
| Submit or cancel | [Button](../resources/js/components/ui/Button.tsx) defaults to a non-submitting button. Specify type submit for form actions. Use secondary for cancel and danger for destructive actions. |
| Text and passwords | [Field](../resources/js/components/ui/Field.tsx) connects labels, validation, password reveal and date formatting. |
| Other controls | [Input, Checkbox and Select](../resources/js/components/ui/Controls.tsx) preserve native form attributes. |
| Switch panels | [Tabs](../resources/js/components/ui/Tabs.tsx) takes visible items and a selection callback. Authorize data on the server. |
| Status and feedback | [Badge and Alert](../resources/js/components/ui/Feedback.tsx) use success, warning, danger or info with meaningful text. |
| Data lists | [DataTable](../resources/js/components/tables/DataTable.tsx) provides a labeled table with a scrolling wrapper. Supply table headers and rows. Use SearchInput and Pagination with server-side filtering. |

Use native dialog methods with Modal, give it an accessible name and support Escape and cancel. Keep the account drawer separate. Use Inertia links for navigation, with the shared primary or secondary class when presented as actions.

Use the optional `header` prop of [AppLayout](../resources/js/layouts/AppLayout.tsx) for a page-specific badge and actions. Set the optional `fullView` prop to hide the sidebar and its mobile opener while retaining the main header and the saved sidebar preference. Keep the exit action in the header. Keep a single page title. Let shortcuts wrap on small screens and preserve the shared divider and theme toggle.

## Adaptive layouts

Design for the space a component actually has, including when the sidebar is open. On phones and tablets, stack panels, wrap actions and keep dialog controls reachable in either orientation. Support touch, mouse, keyboard and directional navigation where available. Provide a way to access hover details by touch and keyboard.

On desktops and large TVs, use available width for useful columns. Limit form and paragraph widths. Scale headings, chart labels, values and focus indicators for viewing distance. Keep essential information visible when users zoom or resize.

## Titles and labels

Use a short title or label that stands on its own. Skip routine subtitles and repeated explanations under page headings, panels, charts, dialogs and fields. When creating or updating shared components, make descriptions optional and omit empty wrappers and spacing.

Keep information people need to act safely or interpret a value, such as **Date hired (YYYY-MM-DD)**, **Sample data**, units and deletion warnings. Show validation messages when relevant. Preserve accessible names and instructions. Move longer explanations to a keyboard-accessible help control or the general guide.

## Notifications and confirmations

[SweetAlert2 helpers](../resources/js/lib/alerts.ts) and [alert styles](../resources/css/alerts.css) are bundled locally. The app entry installs the Inertia listeners once. Use the following patterns on all pages.

- Return a short success message in the shared session `status` after a successful save. The initial page and successful Inertia visits display it once. Avoid a second success call from the form.
- Use `notify(message, 'info')` for a local notification and `showErrors` for action failures without a field. Success messages time out. Other messages stay until dismissed or replaced. Keep important instructions available on the relevant page.
- Await `confirmAction({ title, message, action, danger })` and proceed only on confirmation. Use a specific action label and include consequences where needed. Pass plain text. Cancel and Escape must leave data untouched.
- Keep password and options forms in Modal. Use Field for inline validation and Alert for persistent in-page warnings. Keep loading, empty and retry states with their content. Never send passwords or private diagnostics to a notification.

## Tokens and themes

[Tokens](../resources/css/tokens.css) define 3px details, 4px controls and 6px panels. Default controls are 36px, compact groups 32px and spacious authentication forms 40px. These are minimum heights so text can wrap. Buttons also accept a size override. Body text uses 14px, compact and table text 13px, table headers 11px, page headings 20px and section headings 16px at normal browser settings.

[ThemeProvider](../resources/js/providers/ThemeProvider.tsx) chooses the personal or platform palette and mode. [Brand assets](../resources/js/lib/brandAssets.ts) define the palette pairs. [Themes](../resources/css/themes.css) derive canvas, surface, foreground, muted, primary, on-primary, border and semantic status colors. [Components](../resources/css/components.css) apply them. Change these shared sources before adding local exceptions.

## Verification

- Check representative phone, tablet, desktop and TV viewports. Starting points in CSS pixels are 360 × 800, 768 × 1024, 1366 × 768 and 1920 × 1080. Rotate phones and tablets and include 3840 × 2160 for 4K displays. These are test sizes, not fixed breakpoints.
- Check both sidebar states, zoom, long labels, charts, navigation and dialogs. Look for clipping, overlap, page-wide horizontal scrolling and actions that require hover. Test visible focus and access by touch and keyboard. Record any device or remote-control checks that could only be simulated.
- Review titles and labels for repetitive explanations. Verify required instructions, errors and warnings remain clear.
- For shared changes, check all six palettes in light and dark mode. Verify System follows the device. Check error and empty states, read-only inputs and form submission. Check an error response with missing shared props. Test the compiled site without remote assets. Use synthetic accounts in an isolated database.
