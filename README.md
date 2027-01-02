# Aakash Dwivedy — Personal Developer Dashboard

A static engineering portfolio built with Astro 5, TypeScript, Tailwind CSS 4, and MDX. The site lives in [`apps/web`](apps/web/) in a pnpm workspace and deploys to GitHub Pages. OpenSpec is the project's specification system.

## Portfolio

The desktop home page pairs a wider, document-scrolling main column with a sticky profile sidebar (`top: 3.5rem`, matching the shell padding so it stays stationary from top to bottom) on screens with enough width (`>= 64rem`) and height (`>= 46rem`). Shorter desktop viewports and smaller screens keep the profile in normal document flow above the main content, placing the circular portrait beside the name and role where space permits. The minimal sidebar shows a compact circular illustrated portrait (`/aakash-avatar.webp`, encoded from `apps/web/src/assets/aakash.png`) with a subtle 1px warm-grey border (`rgba(168, 162, 158, 0.4)`), Aakash's name, role, tagline (`Android roots, full-stack habits, applied AI on top.`), personal quote (`I like turning ideas into useful, well-crafted software.`), a subtle horizontal divider, `Resume ↗` and `Email` text actions in one row, four borderless social links (`GitHub`, `LinkedIn`, `X`, `LeetCode`) in a second row, and the terminal signature (`> building thoughtful software_`, respecting reduced motion). GitHub followers and LeetCode solved counts come from the validated activity snapshots when available (falling back to icon-only when unavailable), while LinkedIn (`8.5K`) and X (`7`) use `socialCounts` in [`site.ts`](apps/web/src/config/site.ts). The sidebar intentionally omits availability status, section navigation, and theme controls. Email copies the configured address or reveals a selectable direct-email link if the clipboard is unavailable. Without JavaScript, Email opens the configured mailto destination. The site uses the dark night theme permanently across all pages (`color-scheme: dark`).

The main column presents **Work**, **Activity**, **Experience**, **Stack**, and **Contact** in that order. Experience presents the existing NxtGenAI role and five projects on a borderless, divider-free vertical timeline with mint-green project icons. Stack retains the existing technologies and categories in the syntax-highlighted `stack.conf` panel. Currently building and Changelog are intentionally out of scope.

The `/links` route and its sitemap entry were removed. Both `/links` and `/links/` use the existing missing-page behavior. Profile destinations live in the sidebar. Shared footers retain copyright, the automatic year, and the decorative cursor, which blinks unless reduced motion is requested. They omit the links-page and back-to-top controls.

### Work and TabX

The validated [MDX work collection](apps/web/src/content/work/) supplies the responsive, equal-height desktop project grid. Homepage cards use a compact **Minimal Inline** layout: title with `↗` and category metadata on the same header row, concise summary, and a bottom-aligned row of neutral technology pills (non-interactive labels). Cards support approved local previews with alternative text; both currently use the text-only fallback because approved screenshots are unavailable.

1. **MindStackAI** displays `Android · AI · RAG` beside its title, retains its summary, neutral technology pills (`Kotlin`, `Jetpack Compose`, `RoomDB`, `Gemini API`), and [repository](https://github.com/dwivedyaakash/MindStackAI), intentionally omitting the earlier architectural tradeoff callout on the homepage card.
2. **TabX** uses a compact home card with an internal title link to `/tabx` (retaining `↗`), neutral technology pills (`HTML`, `CSS`, `JavaScript`, `Extension APIs`, `IndexedDB`), and a subtle mint-tinted outline download icon in the header row linking to the [Chrome Web Store](https://chromewebstore.google.com/detail/tabx/mjchkgpommfgjmjccnpnpjkfihahldlj). The homepage card intentionally differs from the dedicated `/tabx` detail page, which uses the visible TabX title as its sole page heading and shows the approved description, features, optional bookmark-access notice, header download icon, and privacy policy link (placed at the right end of the skills row when space permits, wrapping to the bottom-right on narrow screens). The policy is served and listed in the sitemap at exactly [`/tabx/privacy-policy.html`](https://dwivedyaakash.github.io/tabx/privacy-policy.html).

### Contact

The form has required Name, Email, and Message fields with subtle `var(--border)` default borders, a single blue `:focus-visible` indicator, native validation, an email input type, and length limits. **Send message ↗** is outlined by default (`border-[var(--blue)] text-[var(--blue)]`), fills with `var(--blue)` on hover/pressed, and becomes enabled when its JavaScript handler is ready. The form uses EmailJS with a honeypot, duplicate in-flight submission protection, and live status announcements for sending, success, and failure. With missing configuration or a failed send, it offers the configured direct-email link. With JavaScript disabled, the disabled button and direct-email fallback remain visible.

Local delivery needs these build-time settings. The Pages workflow reads a repository Actions variable first, then a secret with the same name. These values are part of the EmailJS browser configuration and are visible to clients. Keep private EmailJS credentials out of the browser bundle and out of Git.

- `PUBLIC_EMAILJS_SERVICE_ID`
- `PUBLIC_EMAILJS_TEMPLATE_ID`
- `PUBLIC_EMAILJS_PUBLIC_KEY`

## Developer activity

Both profile usernames are `dwivedyaakash`. The profile URLs and identifiers are centralized in [`site.ts`](apps/web/src/config/site.ts).

| Provider | Source | Display |
| --- | --- | --- |
| [GitHub](https://github.com/dwivedyaakash) | Official [GraphQL contributions calendar](https://docs.github.com/en/graphql/reference/users) | Daily contributions, period total, active days, longest streak, and optional profile follower count (`followers.totalCount`). Counts are limited to activity visible to the configured credential. |
| [LeetCode](https://leetcode.com/u/dwivedyaakash/) | Cookie-free, undocumented GraphQL endpoint used by its public profile | Daily submissions, active submission days, and longest submission streak. Lifetime unique solved counts and the Easy, Medium, and Hard breakdown appear when a consistent breakdown is available. A positive contest rating appears only if the profile reports participation. |

- **Dates and totals** use a trailing twelve-month UTC window ending on the refresh day. The start is the day after the previous-year anniversary, clamped for leap day. Active days have positive counts. Consecutive active days form a streak, which ends at zero or a missing date. Period totals use known days. LeetCode submission counts and lifetime distinct solved counts are different measures.
- **Normalization** checks the profile identity, response structure, dates, and nonnegative integer counts. The build validates snapshot identity, date window, count coverage, and optional metrics. Missing GitHub days and missing LeetCode calendar years are unknown. A missing day inside a returned LeetCode year is zero. A refresh replaces a snapshot only when every date in the requested UTC window has a verified count. Unknown dates are never filled with zero to make a partial response complete.
- **Rendering** uses minimal, full-width stacked cards with a header (icon, new-tab profile link with `↗`, and `<N> contributions · past year` for GitHub or `<N> solved · all time` for LeetCode) and a responsive full-width static SVG heatmap (`Mon`/`Wed`/`Fri` weekday labels, non-crowding month labels, square cells) with no visible labels or controls below the heatmap. Visible stale, incomplete, empty, and unavailable warnings appear above the heatmap when relevant. Exact UTC date ranges, period statistics, difficulty counts, update timestamps, and daily counts remain available to screen readers via visually hidden (`sr-only`) markup without JavaScript. The charts use mint for GitHub and amber for LeetCode. On narrow screens only the chart region scrolls horizontally. The browser makes no requests to either activity API.
- **Storage and failures** use separate provider JSON files in the ignored `.activity/` directory. GitHub Actions caches the directory and the last successful deployment fingerprint outside Git. A failed or incomplete refresh retains that provider's last valid snapshot, window, and original timestamp and marks it stale. Without a cached snapshot, an incomplete response leaves activity unavailable. A subsequent complete response replaces the snapshot and clears the failure flag. Older cached partial snapshots can still be read and are labeled stale with their partial-update timestamp. Snapshots are also labeled stale when their age exceeds 48 hours at build time. An entirely known zero-activity window shows an empty-period message. With no valid snapshot the card shows an unavailable state and the profile link. Cache persistence is best effort. An evicted cache may leave a provider unavailable until a successful refresh.
- **Authentication and privacy** use the workflow token by default for GitHub. If the Actions refresh reports an authentication or access failure with that token, set the repository Actions secret `ACTIVITY_GITHUB_TOKEN` under **Settings → Secrets and variables → Actions → Repository secrets**. Use a minimally scoped token with access limited to public data. For local GitHub refreshes, set `ACTIVITY_GITHUB_TOKEN` in the root `.env` file or export it in the shell. An inherited shell value takes precedence. LeetCode needs no credentials. Refreshes use a 10-second timeout and up to three attempts for retryable transport failures and HTTP responses. Snapshot files contain normalized public metrics, not response bodies or credentials. The activity token stays in the refresh process, outside the generated site.

Local `pnpm activity:refresh` runs produced complete snapshots for both LeetCode and GitHub (including `followers: 32`) using the local `.env` token, and rendered in the local static build. LeetCode can change its endpoint or rate-limit requests. Hosted GitHub Actions refreshes, cache restoration, and live GitHub Pages deployment remain unverified until deployed.

## Local development

Use Node.js 22 and the pnpm version declared in [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run the project checks from the repository root.

```sh
pnpm check
pnpm build
pnpm check:contrast
pnpm check:placeholders --strict
pnpm test:activity
pnpm exec playwright install chromium
pnpm test:smoke
openspec validate --all
```

Run `pnpm preview` to preview the static output after a build. With no preview already running, Playwright starts a preview on port 4321. Its isolated fixture server uses port 4322. Tests use deterministic activity fixtures and mocked EmailJS requests.

To populate activity locally, run `pnpm activity:refresh` from the repository root and reload the dev page or rebuild with `pnpm build`. The command attempts each provider independently and prints safe outcomes such as missing configuration, HTTP status, incomplete data, or success. It writes usable snapshots to the ignored root `.activity/` directory. Set `ACTIVITY_SNAPSHOT_DIR` to an absolute path to override the local snapshot directory. The default build and verification commands require neither activity credentials nor a live provider response. Keep local environment files out of Git.

## GitHub Pages

Set the Pages build source to **GitHub Actions**, keep Actions enabled, and use `main` as the deployment branch. The [Pages workflow](.github/workflows/deploy.yml) builds static output in `apps/web/dist`, uploads it as a Pages artifact, and deploys to the `github-pages` environment.

| Trigger | Activity refresh | Deployment |
| --- | --- | --- |
| Push to `main` | Restores the cache and refreshes only providers without a complete snapshot | Builds and deploys |
| Manual dispatch | Refreshes on `main`; otherwise reads restored snapshots | Builds and deploys |
| Weekly on Sunday at 03:30 UTC (09:00 India time) | Refreshes on `main` | Skips deployment if the Git SHA, snapshots, and stale states match the last successful deployment marker |

The first push containing this workflow can seed an empty cache. Scheduled runs and manual runs on `main` still refresh both providers. The workflow serializes Pages runs through a shared concurrency group. Snapshot and fingerprint caches may be evicted. The workflow never commits generated data. The separate [CI workflow](.github/workflows/ci.yml) runs project checks and deterministic tests.

## OpenSpec workflow

Use `openspec list --json` to inspect active work. Canonical requirements live in [`openspec/specs`](openspec/specs/) and active plans in [`openspec/changes`](openspec/changes/). Propose changes with requirements and scenarios, implement and verify them, reconcile approved deltas with the canonical specs, and archive changes after their remaining verification is complete. Preserve archived records as historical context.
