# Proposal

## Why

The narrow portfolio introduces Aakash and his work, but gives project visuals and ongoing engineering activity little room. A personal developer dashboard can make those signals easier to scan while keeping the site's existing engineering voice.

## What Changes

- Widen the home page with a sticky profile sidebar and a main column that scrolls with the document. Stack both on mobile.
- Add project cards that support approved screenshots, GitHub and LeetCode activity, and a clearer experience hierarchy.
- Keep `stack.conf`, paper and night themes, and the EmailJS contact form with a visible Send message button.
- **BREAKING** Remove `/links` and its sitemap entry. Move its profile destinations into the home sidebar and remove both `/links` and back-to-top links from all footers.

## Capabilities

### New Capabilities

- `developer-activity` — Public GitHub and LeetCode calendars and statistics with freshness and availability states.

### Modified Capabilities

- `portfolio` — Responsive home layout, project media, experience, stack, contact, and supporting routes.

## Impact

Changes affect the Astro home shell, components, MDX work schema, typed content, styles, static deploy inputs, and Playwright assertions. Keep the Astro 5, TypeScript, Tailwind CSS 4, MDX, pnpm, GitHub Pages and OpenSpec architecture. Preserve the TabX detail and privacy pages and the custom 404 behavior.

## Approved scope revision

The initial proposal included Currently building and Changelog. Both were subsequently excluded from the redesign. The approved main content order is Work, Activity, Experience, Stack, and Contact.
