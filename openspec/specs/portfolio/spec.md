# Portfolio

## Purpose

Present Aakash Dwivedy's engineering experience and work in a fast, accessible static portfolio.

## Requirements

### Requirement: Portfolio overview
The home page SHALL present the owner's name, role, availability, profile links, selected work, experience, technology stack, and contact section in a responsive single-column layout.

#### Scenario: Recruiter visits the home page
- **WHEN** a visitor opens the home page
- **THEN** the portfolio displays the owner's identity, role, availability, and links to the resume, GitHub, LinkedIn, and email

### Requirement: Work entries
The site SHALL load selected work from validated MDX content entries, ordered by their configured order, and SHALL avoid exposing repository URLs for NDA-sanitized entries.

#### Scenario: Work is displayed
- **WHEN** the home page is rendered
- **THEN** selected work entries appear in order with their descriptive details

### Requirement: Theme preference
The site SHALL support night and paper themes, default to night, and persist the visitor's preference when local storage is available.

#### Scenario: Storage is unavailable
- **WHEN** a visitor changes the theme while local storage is blocked
- **THEN** the theme changes for the current page without an error

### Requirement: Contact form
The contact form SHALL accept a name, email address, and message, use configured EmailJS credentials to send submissions, and provide an email fallback when sending fails or configuration is missing.

#### Scenario: Contact delivery fails
- **WHEN** a valid form submission cannot be sent
- **THEN** the visitor sees an error and a direct email option

### Requirement: Accessible static content
Core portfolio content and profile links SHALL remain readable with JavaScript disabled, and the interface SHALL support keyboard navigation, responsive viewports, and reduced motion.

#### Scenario: JavaScript is disabled
- **WHEN** a visitor opens the portfolio without JavaScript
- **THEN** the core content and direct contact email remain available

### Requirement: Supporting pages
The site SHALL provide a profile links page and a custom 404 page, and generate a sitemap for its static deployment.

#### Scenario: Visitor opens the profile links page
- **WHEN** a visitor opens /links
- **THEN** the site presents links to the resume, GitHub, LinkedIn, X, and LeetCode

### Requirement: Accurate and sanitized content
The portfolio SHALL use verified public information and sanitized descriptions of enterprise work, and SHALL NOT expose confidential source code, credentials, internal endpoints, private metrics, or confidential screenshots.

#### Scenario: Enterprise work is presented
- **WHEN** experience or work relating to an employer is published
- **THEN** the content uses sanitized descriptions and excludes confidential material

### Requirement: Static deployment
The site SHALL build as static output suitable for GitHub Pages, without requiring an application backend to render its core content.

#### Scenario: Static build is deployed
- **WHEN** the generated site is hosted on GitHub Pages
- **THEN** visitors can access the portfolio, links page, and custom 404 page

### Requirement: Email interaction
Email links SHALL retain a mailto destination and, where clipboard access succeeds, copy the email address with visible feedback.

#### Scenario: Clipboard access is unavailable
- **WHEN** a visitor activates an email link without clipboard access
- **THEN** the mailto link remains available as a fallback

### Requirement: Missing page handling
The custom 404 page SHALL be marked noindex and provide a route back to the portfolio. When JavaScript is available, it SHALL display the missing path as text, truncated when long.

#### Scenario: Missing path contains markup
- **WHEN** a visitor reaches the 404 page with markup in the path
- **THEN** the path is displayed as text rather than interpreted as HTML

### Requirement: TabX project page
The site SHALL display TabX as the second work entry with a compact home card and a detailed card at /tabx. The home card intentionally omits the detailed callout, description, features, bookmark permission notice, and direct privacy policy link; visitors reach those details and the policy through /tabx. The internal TabX title link SHALL display the ↗ arrow to match the project-card link style. The Chrome extension download SHALL be shown as unavailable until a URL is supplied.

#### Scenario: Visitor views the compact home card
- **WHEN** a visitor opens the home page without JavaScript
- **THEN** the second work card displays the TabX one-liner and an internal title link to /tabx with the ↗ arrow
- **AND** the card omits the detailed callout, description, features, permission notice, and direct privacy policy link
- **AND** the unavailable download is not a link

#### Scenario: Visitor opens TabX details
- **WHEN** a visitor follows the TabX title link to /tabx without JavaScript
- **THEN** the detailed card displays the approved description, features, and bookmark permission notice
- **AND** its privacy policy link points to /tabx/privacy-policy.html
- **AND** the unavailable download is not a link

### Requirement: TabX privacy policy
The site SHALL serve the TabX privacy policy at /tabx/privacy-policy.html using the portfolio's responsive themes, and the policy SHALL remain readable without JavaScript.

#### Scenario: Visitor follows the privacy policy link
- **WHEN** a visitor follows the TabX privacy policy link
- **THEN** the supplied policy is displayed at /tabx/privacy-policy.html with its headings, lists, inline code, and Chrome Web Store User Data Policy link
