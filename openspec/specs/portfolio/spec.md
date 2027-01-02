# Portfolio

## Purpose

Present Aakash Dwivedy's identity, engineering work, activity, experience, stack and contact in a fast, accessible static developer dashboard.

## Requirements

### Requirement: Portfolio overview
The home page SHALL pair a minimal, sticky desktop profile sidebar with a wider document-scrolling main column, stacking on mobile with the portrait beside the name and role where space permits. The sidebar intentionally omits availability status, section navigation, and theme controls.

#### Scenario: Recruiter visits the home page
- **WHEN** the visitor scrolls the home page at a desktop width with room for the profile (`>= 64rem` wide and `>= 46rem` tall)
- **THEN** the profile stays stationary (`position: sticky; top: 3.5rem`) alongside the main content and provides Resume, GitHub, LinkedIn, X, LeetCode and Email using the existing destinations
- **AND** shorter desktop viewports and mobile widths keep the profile in normal document flow without clipping or overlap

#### Scenario: Visitor navigates profile links
- **WHEN** the profile links are displayed
- **THEN** Resume and Email share one row, followed by GitHub, LinkedIn, X, and LeetCode in one icon-and-metric row with accessible link names, tooltips, and visible keyboard focus
- **AND** GitHub followers and LeetCode solved counts use validated snapshot data when available (falling back to icon-only when unavailable), while LinkedIn and X use configured values

#### Scenario: Visitor opens the home page on a narrow screen
- **WHEN** the viewport cannot accommodate both columns
- **THEN** the profile and main content stack in reading order with no horizontal page overflow

#### Scenario: Visitor navigates the dashboard
- **WHEN** a visitor reads the main content or follows a section anchor URL
- **THEN** Work, Activity, Experience, Stack, and Contact are available in that order

### Requirement: Work entries
The site SHALL render validated MDX work entries in configured order using a responsive grid. Cards SHALL show the title, category, summary, stack, and applicable links. Each card SHALL show an approved real screenshot with meaningful alt text when available and use a compact text layout otherwise. NDA-sanitized entries SHALL omit repository URLs and confidential media.

#### Scenario: Work is displayed
- **WHEN** one entry has an approved screenshot and another has no approved screenshot
- **THEN** both appear in configured order with descriptive details, and only the approved screenshot is rendered
- **AND** TabX retains its compact home content and detail link

#### Scenario: Work section has room for two cards
- **WHEN** the Work section can fit two readable cards
- **THEN** the cards appear side by side in configured order

#### Scenario: Work section width changes
- **WHEN** the Work section is too narrow to fit two readable cards
- **THEN** the cards stack in their configured order

### Requirement: Theme preference
The site SHALL use the dark night theme permanently across all pages (`color-scheme: dark`), ignoring saved or system light-theme preferences and rendering without a theme toggle or light-theme flash.

#### Scenario: Visitor opens any page
- **WHEN** a visitor loads any route regardless of saved storage or system color-scheme preference
- **THEN** the page renders immediately in the dark night theme without a theme toggle control

### Requirement: Contact form
The contact form SHALL accept Name, Email, and Message with subdued borders, a single blue focus ring, and an outlined “Send message ↗” button that fills with blue on hover/pressed. It SHALL use configured EmailJS credentials, validation, honeypot, duplicate-submit protection, live status feedback, and a direct-email fallback.

#### Scenario: Visitor views the form
- **WHEN** the Contact section is displayed
- **THEN** the form uses the main content width and its fields have visible boundaries and single keyboard focus indicators

#### Scenario: Contact delivery fails
- **WHEN** a valid form submission cannot be sent
- **THEN** the visitor sees an error and a direct email option

#### Scenario: Visitor submits a valid message
- **WHEN** a visitor activates Send message and EmailJS confirms delivery
- **THEN** the form displays accessible success feedback

#### Scenario: A submission is in progress
- **WHEN** the visitor submits a valid message and delivery is pending
- **THEN** the form announces the sending state and prevents another submission

#### Scenario: Contact JavaScript is unavailable
- **WHEN** the visitor loads the page without JavaScript
- **THEN** the submit button remains visible but disabled, and the form offers the configured direct-email link

### Requirement: Accessible static content
Core portfolio content and profile links SHALL remain readable with JavaScript disabled, and the interface SHALL support keyboard navigation, responsive viewports, and reduced motion.

#### Scenario: JavaScript is disabled
- **WHEN** a visitor opens the portfolio without JavaScript
- **THEN** the core content and direct contact email remain available

### Requirement: Supporting pages
The site SHALL provide a custom 404 page and a sitemap for the static deployment. It SHALL remove the profile links route and exclude it from the sitemap. Site footers SHALL retain the copyright with the automatically generated year and decorative cursor, and SHALL omit the profile links route and back-to-top navigation.

#### Scenario: Visitor requests the former links page
- **WHEN** a visitor requests /links or /links/ after removal on the deployed site
- **THEN** the request uses the site's missing-page handling with a route back to the portfolio

#### Scenario: Visitor reads a site footer
- **WHEN** any remaining page with a footer is displayed
- **THEN** its footer displays the copyright and year without links-page or back-to-top controls

#### Scenario: Visitor requests reduced motion
- **WHEN** reduced motion is requested
- **THEN** the decorative footer cursor is steady

#### Scenario: Visitor has no reduced-motion preference
- **WHEN** the footer is displayed with no motion preference set
- **THEN** its decorative cursor blinks

### Requirement: Accurate and sanitized content
The portfolio SHALL use verified public information and sanitized descriptions of enterprise work, and SHALL NOT expose confidential source code, credentials, internal endpoints, private metrics, or confidential screenshots.

#### Scenario: Enterprise work is presented
- **WHEN** experience or work relating to an employer is published
- **THEN** the content uses sanitized descriptions and excludes confidential material

#### Scenario: Browser console displays the site greeting
- **WHEN** the shared greeting appears in the browser console
- **THEN** the greeting omits the retired links route

### Requirement: Static deployment
The site SHALL build as static output suitable for GitHub Pages, without requiring an application backend to render its core content.

#### Scenario: Static build is deployed
- **WHEN** the generated site is hosted on GitHub Pages
- **THEN** visitors can access the portfolio, TabX detail and privacy policy pages, and custom 404 page without a runtime application backend

### Requirement: Email interaction
Email links SHALL retain a mailto destination and, where clipboard access succeeds, copy the email address with visible feedback.

#### Scenario: Clipboard access is unavailable
- **WHEN** a visitor activates an email link without clipboard access
- **THEN** the profile exposes a selectable address and direct-email link without forcing a mail app to open

#### Scenario: JavaScript is disabled
- **WHEN** a visitor opens the portfolio without JavaScript
- **THEN** the profile Email link retains its direct mailto destination

### Requirement: Missing page handling
The custom 404 page SHALL be marked noindex and provide a route back to the portfolio. When JavaScript is available, it SHALL display the missing path as text, truncated when long.

#### Scenario: Missing path contains markup
- **WHEN** a visitor reaches the 404 page with markup in the path
- **THEN** the path is displayed as text rather than interpreted as HTML

### Requirement: TabX project page
The site SHALL display TabX as the second work entry with a compact home card and a detailed card at /tabx. The home card intentionally omits detailed copy and the privacy policy link. Both cards SHALL display a mint-tinted header download icon linking to the Chrome Web Store in a new tab.

#### Scenario: Heading levels identify home cards and the detail page
- **WHEN** a visitor reads the project headings
- **THEN** home project cards use h3 headings and the visible TabX detail title is the page's only h1

#### Scenario: Visitor views the compact home card
- **WHEN** a visitor opens the home page without JavaScript
- **THEN** the second work card displays the TabX title alongside its category (`Web · Chrome extension`) and download icon, the one-liner, neutral technology pills, and an internal title link to /tabx with the ↗ arrow
- **AND** the card omits the detailed callout, description, features, permission notice, and direct privacy policy link

#### Scenario: Visitor opens TabX details
- **WHEN** a visitor follows the TabX title link to /tabx without JavaScript
- **THEN** the detailed card displays the approved description, features, bookmark permission notice, neutral technology pills, and the Chrome Web Store download icon in the header row
- **AND** its privacy policy link points to /tabx/privacy-policy.html at the right end of the skills row when space permits, wrapping to the bottom-right on narrow screens

### Requirement: TabX privacy policy
The site SHALL serve the TabX privacy policy at /tabx/privacy-policy.html using the portfolio's permanent dark layout. The policy SHALL preserve the approved text and remain readable without JavaScript. Its canonical and sitemap URLs SHALL end in /tabx/privacy-policy.html without a trailing slash.

#### Scenario: Visitor follows the privacy policy link
- **WHEN** a visitor follows the TabX privacy policy link
- **THEN** the supplied policy is displayed at /tabx/privacy-policy.html with its headings, lists, inline code, and Chrome Web Store User Data Policy link

#### Scenario: Sitemap includes the TabX privacy policy
- **WHEN** the static site emits its sitemap
- **THEN** it lists https://dwivedyaakash.github.io/tabx/privacy-policy.html without a trailing slash

### Requirement: Experience presentation
The home page SHALL present employment in a connected, borderless vertical timeline without internal horizontal dividers, distinguishing employer, role, employment dates (with calendar icon), and location (with location pin icon) from the three-column project list (mint-green outline icon in a subtle rounded-square container, plain monospace project name, and comma-separated summary). It SHALL retain the existing sanitized experience content.

#### Scenario: Visitor scans experience on mobile
- **WHEN** a visitor reads the experience section on a narrow viewport
- **THEN** role, employer, dates and location are legible, and each system remains associated with its contribution without clipping or horizontal scrolling

### Requirement: Stack configuration presentation
The home page SHALL present the existing stack categories and technologies as a syntax-highlighted stack.conf configuration with a visible filename header.

#### Scenario: Visitor reads the stack on a narrow screen
- **WHEN** the visitor opens the portfolio on a narrow viewport with JavaScript disabled
- **THEN** every configuration line is readable and the stack does not create horizontal page overflow

### Requirement: MindStackAI project card
The site SHALL show MindStackAI as the first project in a compact Minimal Inline card equal in height to TabX on desktop, with its category alongside the title, approved summary, neutral technology pills (`Kotlin`, `Jetpack Compose`, `RoomDB`, `Gemini API`), and repository link, intentionally omitting the architectural tradeoff callout.

#### Scenario: Visitor reviews MindStackAI
- **WHEN** the Work section renders
- **THEN** the first card displays the title beside `Android · AI · RAG`, its summary, neutral technology pills aligned at the bottom, and links to the existing MindStackAI repository without the tradeoff callout
