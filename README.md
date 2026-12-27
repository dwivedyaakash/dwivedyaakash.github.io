# Aakash Dwivedy — Engineering Portfolio

A static portfolio built with Astro, TypeScript, Tailwind CSS, and MDX. The web application lives in `apps/web` and deploys to GitHub Pages.

## Development

Use Node.js 22 and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run the checks used by the project:

```sh
pnpm check
pnpm build
pnpm check:contrast
pnpm check:placeholders --strict
pnpm test:smoke
```

The smoke suite uses Playwright Chromium; install it with `pnpm exec playwright install chromium` if needed. The contact form uses `PUBLIC_EMAILJS_SERVICE_ID`, `PUBLIC_EMAILJS_TEMPLATE_ID`, and `PUBLIC_EMAILJS_PUBLIC_KEY`; without them it offers a direct-email fallback. Do not commit `.env` files.

## Specifications and changes

OpenSpec is the source of project specifications. Current behavior is documented in `openspec/specs/`; planned work belongs in `openspec/changes/`. Use the OpenSpec workflow to propose a change, implement and verify it, then archive it to update the current specifications. Inspect the project with `openspec list --json` and validate artifacts with `openspec validate --all`. Keep specifications aligned with shipped behavior, preserve sanitized enterprise information, and avoid inventing unverified portfolio claims.
