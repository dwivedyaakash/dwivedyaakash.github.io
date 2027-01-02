# Design

## Context

Before the redesign, the home page used the same narrow layout as supporting routes and exposed a separate profile links page. The redesigned home uses the dashboard variant of `BaseLayout.astro`. Supporting pages retain the reading-width layout. The only approved image asset available locally is the site favicon.

## Goals / Non-Goals

**Goals**

- Give identity, projects, activity and experience distinct places in an accessible static home page.
- Keep the existing engineering typography and theme tokens and use real material from Aakash's work.

**Non-goals**

- New application backend, live widgets, a change to EmailJS, or redesigns of the TabX detail, privacy, or 404 pages beyond shared navigation and footer styling. Currently building and Changelog are outside the approved scope.

## Decisions

1. Add a dashboard variant to the shared layout so supporting pages retain their reading width. The dashboard uses a 1024px two-column breakpoint, a 1280px maximum shell, and a 288px sidebar. Sticky positioning applies at and above 736px viewport height. Use document scrolling for native anchors and keyboard navigation. Keep one DOM order from profile to main to footer and preserve the skip link target. The profile has no portrait while no approved asset is available. Place the theme toggle and the six configured destinations in the profile. Reuse the existing email copy feedback and mailto fallback.
2. The main column contains Work, Activity, Experience, Stack, and Contact in that order. Use the existing mono section markers, shared theme tokens and modest rules to tie the layout to the existing portfolio. Group roles on a thin timeline and place employment dates and location beside the company and role on wider screens. Keep project descriptions next to their system labels without adding project dates. Use a compact filename header on stack.conf and wrap long lines while preserving syntax highlighting. Reuse the typed experience records and stack data.
3. Extend work frontmatter with optional validated local image metadata and alt text. Optimize approved captures through Astro's asset pipeline, reserve their dimensions, and lazy-load below the fold. Use a metadata-led card when the screenshot is missing. Retain the MDX ordering, TabX compact and detail contract, and NDA sanitization. Confirm media rights and scrub test accounts, tokens and private information before adding captures.
4. Render activity from validated per-provider public snapshots, restored by the existing Pages workflow. Schedule daily refreshes in that workflow and keep its push, manual and January 1 triggers. Serialize deployments and compare code and rendered activity state against the last successful deployment before publishing daily. Cache the provider files and deployment marker outside Git. GitHub uses its official GraphQL contributions calendar with the workflow token or a minimal public-read secret. LeetCode uses its verified cookie-free public profile GraphQL endpoint. Bucket dates in UTC and display independent contribution, submission and lifetime solved metrics. A provider's last good snapshot survives fetch failure and displays its actual refresh timestamp. Mark it stale on failure or after 48 hours at build time. Preserve keyboard access through expandable daily details and a horizontally scrollable chart region.
5. Replace the single-column overview requirement with responsive behavior. Replace Supporting pages and Static deployment references to the links page with removal, sitemap and custom 404 expectations. Delete the source route without a redirect and remove footer controls and obsolete props. Audit links including the 404 footer, and preserve the skip link, sitemap and existing custom 404 semantics. Keep EmailJS and its direct-email fallback. Render the submit button disabled until its handler is ready and keep it disabled during delivery. Announce delivery states and preserve the form fields on failure. Share supporting-page navigation styling while preserving the exact TabX policy text and URL.

## Risks / Trade-offs

- Bookmarks to /links will return a 404. The custom 404 gives visitors a route back to the sidebar.
- LeetCode availability, provider terms, rate limits and activity semantics may limit coverage. Use independent snapshots, explicit timestamps, and honest stale and unavailable states. The cookie-free LeetCode response was verified for this profile. The endpoint is undocumented and can change. Actions cache eviction can remove saved snapshots.
- Fixed calendar geometry, long profile lists and narrow cards could cause clipping. Test zoom, keyboard focus, shorter desktops, both themes and no-JavaScript rendering.
- Approved project screenshots and a profile portrait are unavailable. The current text-only cards and portrait-free sidebar are intentional fallbacks. Review rights and content before publishing any new asset.

## Verification status

Local static output, deterministic provider and contact tests, and browser coverage passed. The cookie-free LeetCode profile was tested live. The authenticated GitHub request and scheduled Pages deployment remain unverified in Actions. See the README for the actual schedules, credential settings, and snapshot behavior, including partial snapshots and cache eviction.
