---
name: archify-reference
description: Create offline development diagrams, page flow references and report illustrations when requested. Use for documentation and planning, outside runtime code.
---

# Offline architecture references

This is an independent local guide inspired by tt-a1i/archify (reviewed at 61a8366a3cb50b2c6c69a0b9570adce324bcce15). It does not run Archify or depend on its output format.

1. Identify the question, reader and scope. For an existing page trace the actual route, handler, access checks, Inertia props, UI events and data changes. Label proposed behavior separately. Use synthetic examples without employee data, secrets or internal network details.
2. Choose a flowchart for a user journey, sequence diagram for a request, relationship diagram for tables or a state diagram for approvals. For a report, show filters, reporting period, units, calculations, access restrictions and empty results. Put important decisions, denied paths and recovery steps beside the relevant actions.
3. Use a single reading direction, short labels, explicit arrow verbs and enough whitespace to separate branches. Include a plain-text summary. Preserve meaning without color. Use the project's semantic colors, compact type and small corner radii.
4. Keep developer and general guides paired per AGENTS.md. For HTML use semantic markup and inline SVG with accessible titles and descriptions. Use self-contained local assets. Do not fetch remote fonts, invoke external renderers, install tools, check updates or upload content.
5. Omit promotional footers, Archify reference URLs and tracking from generated pages, diagrams, reports and print output. Retain required legal notices for any third-party assets.
6. Verify against source and render the result offline. Check narrow and desktop views, print clipping, labels, connector crossings and link destinations. For app pages follow the shared design system and existing Inertia structure.
