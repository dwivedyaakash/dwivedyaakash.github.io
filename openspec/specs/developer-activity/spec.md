# Developer activity

## Purpose

Show public engineering and practice activity on the static portfolio with clear provenance, freshness, and accessible summaries.

## Requirements

### Requirement: Public activity and statistics
The Activity section SHALL follow Work and show GitHub and LeetCode cards linked to username `dwivedyaakash` on both platforms. Verified snapshots SHALL display trailing twelve-month UTC calendars, active days, longest streak, and last refresh timestamp. Statistics SHALL use known dates, breaking streaks on zero or unknown dates.

#### Scenario: Both providers supply verified snapshots
- **WHEN** valid public snapshots exist for both accounts
- **THEN** the GitHub card shows total contributions and the LeetCode card distinguishes submissions from lifetime unique solved counts
- **AND** the LeetCode card shows Easy, Medium, and Hard counts when verified and shows a contest rating only for a rated participant

### Requirement: Accessible calendars
The site SHALL render minimal, full-width activity cards statically with a header, a responsive heatmap (`Mon`/`Wed`/`Fri` axis, non-crowding month labels, square cells), and no visible labels or controls below the heatmap. Stale, incomplete, empty, or unavailable warnings SHALL remain visible when relevant.

#### Scenario: Visitor reads activity with JavaScript disabled
- **WHEN** a visitor reads the activity cards without JavaScript
- **THEN** GitHub shows `<N> contributions · past year` and LeetCode shows `<N> solved · all time`
- **AND** exact UTC ranges, active days, longest streak, difficulty counts, update timestamps, and daily counts remain accessible in `sr-only` markup without needing color or hover
- **AND** narrow screens scroll horizontally inside the chart region without page-level overflow

#### Scenario: GitHub snapshot includes optional follower count
- **WHEN** a GitHub snapshot includes `followers`
- **THEN** the sidebar displays the follower count beside the GitHub icon, while legacy snapshots lacking `followers` remain valid and render icon-only

### Requirement: Provider failure isolation
The site SHALL build without contacting activity providers. Each card SHALL retain its last good snapshot with a stale label following a refresh failure, or show an unavailable state with its profile link if no valid snapshot exists. A refresh SHALL replace a snapshot only with a complete window of verified counts. Missing dates SHALL be distinct from verified zero counts. Snapshots older than 48 hours SHALL be labeled stale when the site builds.

#### Scenario: Only one provider is unavailable
- **WHEN** a refresh fails for LeetCode and no valid prior LeetCode snapshot exists
- **THEN** the LeetCode card states that activity is unavailable and links to the profile while verified GitHub activity and all core content still render

#### Scenario: A refresh fails after a successful snapshot
- **WHEN** a provider fails to refresh and a valid prior snapshot exists
- **THEN** the card retains that snapshot, marks it stale, and shows its original update timestamp

#### Scenario: A provider returns an incomplete window
- **WHEN** a response lacks verified counts for any requested dates
- **THEN** the provider retains its prior snapshot, window, and timestamp with a stale label, or remains unavailable when no prior snapshot exists
- **AND** other providers can still refresh independently

#### Scenario: A later response covers the entire rolling window
- **WHEN** a provider returns verified counts for every date of the requested rolling window
- **THEN** the complete snapshot replaces the retained data with the new window and actual refresh timestamp, and the refresh failure flag clears

#### Scenario: A verified window has no activity
- **WHEN** the provider reports a complete window with zero activity
- **THEN** the card displays the zero-activity message and zero period statistics without presenting the data as unavailable

### Requirement: Scheduled public snapshot refresh
The Pages workflow SHALL refresh snapshots weekly using the official GitHub GraphQL API and LeetCode's verified cookie-free public profile endpoint. Refreshes SHALL use bounded requests and validate provider responses. GitHub authentication SHALL use a workflow token or an approved minimally scoped secret. Fetch credentials and raw provider responses SHALL stay out of the site and snapshot files. Generated snapshots SHALL stay outside Git.

#### Scenario: Weekly refresh updates the deployed portfolio
- **WHEN** a weekly run changes the published data or freshness indicators
- **THEN** the Pages workflow deploys the updated static site using the shared deployment queue

#### Scenario: Weekly refresh has no visible change
- **WHEN** a weekly run matches the code and rendered activity state of the last successful deployment
- **THEN** it skips the redundant deployment while preserving push and manual deployment behavior

#### Scenario: Cache is restored for another deployment
- **WHEN** a deployment starts after a prior activity refresh
- **THEN** the workflow restores available cached snapshots and the build validates the provider identity, window, counts, and optional statistics before rendering

#### Scenario: Weekly schedule runs
- **WHEN** the default branch is main and the Pages schedule fires
- **THEN** activity refresh runs every Sunday at 03:30 UTC (09:00 India time) using cron `30 3 * * 0`

#### Scenario: First deployment has an empty or partial cache
- **WHEN** a push to main starts a Pages deployment with a provider lacking a complete snapshot
- **THEN** the workflow attempts to seed that provider before building and retains any complete snapshots already restored
- **AND** provider failures do not block the static build, and refresh diagnostics omit credentials and raw response data
