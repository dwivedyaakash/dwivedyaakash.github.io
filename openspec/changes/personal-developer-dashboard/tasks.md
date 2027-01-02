# Tasks

## 1. Home shell and route cleanup

- [x] 1.1 Add a dashboard variant to BaseLayout with sticky profile, fluid document-scrolling main column, mobile stacking and preserved skip navigation. Reuse theme initialization and profile destinations.
- [x] 1.2 Remove the links route, sitemap entry through route removal, footer navigation and obsolete props. Replace links-page expectations in smoke and privacy route coverage. Verify both old path forms are absent from the static build and serve the custom 404 in local preview. GitHub Pages verification is tracked by 4.4.

The layout phase includes section navigation. Playwright covers the two-column layout, sticky and short-window behavior, mobile stacking, keyboard entry, and JavaScript-disabled navigation. No suitable local portrait was available.

## 2. Projects, experience and stack

- [x] 2.2 Add optional local media to the MDX schema and screenshot or metadata-led rendering to home WorkCards. Verify ordering, responsive display, and both compact and detailed TabX contracts. Both entries use the text-only fallback until approved screenshots are available. Review final crops once those assets are added.
- [x] 2.3 Present the existing experience as a timeline and refine the stack.conf editor presentation. Verify their content, responsive layout, and readability in both themes without JavaScript.

The approval-dependent screenshot and portrait work is conditional on assets becoming available. The implemented fallback satisfies the current approved scope. The proposed personal update sections were excluded before implementation.

## 3. Activity

- [x] 3.1 Verify the GitHub GraphQL schema and the configured LeetCode profile's cookie-free calendar and solved data. Document the optional GitHub token and the limits of the LeetCode endpoint.
- [x] 3.2 Add daily refreshes to the Pages workflow with bounded fetches, validated snapshots, independent provider fallback, deployment serialization, and no generated Git changes. Cover success, malformed input, missing days, stale state and failure with fixture tests.
- [x] 3.3 Render static calendars and metric summaries with an accessible legend and expandable daily counts. Verify narrow-screen, empty, stale, and JavaScript-disabled views in Playwright. Live Pages workflow verification remains tracked in 4.4.

## 4. Regression and release verification

- [x] 4.1 Update only affected Playwright expectations. Cover responsive profile placement, footer omissions, project media fallback, activity fallback, themes and keyboard access. Exercise contact with mocked delivery and keep existing TabX, privacy and 404 coverage.
- [x] 4.2 Run pnpm check, pnpm build, pnpm check:contrast, pnpm check:placeholders --strict, and pnpm test:smoke. Inspect the built sitemap, routes and assets for removed links and unintended publication of credentials or private data.
- [x] 4.3 Review rendered output in paper and night at desktop, short desktop, tablet and mobile reflow widths. Polish the shared route header, activity fit, contact controls and footer.
- [ ] 4.4 After deployment is authorized, verify the GitHub credential, independent snapshot restore, scheduled activity publishing and former links-route behavior on GitHub Pages.

## 5. Confirmed QA fixes

- [x] 5.1 Verify complete-window replacement and stale retention for both providers, remove the retired console reference, gate the theme switch on initialization, and use the visible TabX detail title as its sole h1.

## 6. Profile, contact and footer refinements

- [x] 6.1 Verify the two profile link rows, clipboard fallback, full-width themed contact form, removal of the two top dividers, and reduced-motion-aware footer cursor.

## 7. Activity bootstrap and diagnostics

- [x] 7.1 Verify cold-cache bootstrap, provider-specific safe diagnostics, and static rendering with usable and unusable snapshots.

## 8. Approved visual, sidebar, and permanent dark-theme refinements

- [x] 8.1 Reconcile sidebar (WebP portrait with warm-grey border, personal quote, divider, inline social metrics with GitHub followers and LeetCode solved counts, terminal signature, no theme toggle/availability/section nav), Work Minimal Inline cards, divider-free Experience timeline with icons, and Contact single focus ring / outlined Send button. Live Pages deployment remains tracked in 4.4.
