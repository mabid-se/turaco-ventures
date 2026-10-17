# AGENTS.md - turaco-web (Next.js web app)

## What this is

Public website, customer account and admin panel for Turaco Ventures
(domestic tourism, Pakistan). It talks to the NestJS API in the separate
`turaco-api` repo. Requirements: docs/milestones/. Progress: docs/PROGRESS.md.
Design: docs/design/DESIGN.md.

## Commands

- Install: `pnpm install`
- Dev server: `pnpm	dev`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Unit tests: `pnpm	test` E2E tests: `pnpm test:e2e
- Build: `pnpm	build`
- Regenerate API client from openapi.json: `pnpm api:generate`

Always run lint and typecheck before saying a task is done.

## Stack

Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui, TanStack Query,
TanStack Table, react-hook-form + zod, Better Auth client.
English only. PKR only.

## Rules

- Get all API data through the generated client in src/lib/api. Never hand-write API types or fetch URLs.
- Never calculate prices or totals in the browser to be saved. Show what the API returns.
- Use shadcn/ui and the design tokens. No new UI libraries. Follow DESIGN.md.
- Money: formatPKR() / <MoneyText>. Dates: the Pakistan-time helper.
- Server components by default. Add "use client" only when needed.
- Forms: react-hook-form + zod, inline errors, toast on success or failure.
- Every list page has loading, empty and error states.
- Public pages need SEO metadata. /admin, /account and /q are noindex.
- Mobile-first. The staff expense screen must work one-handed on a phone.
- Hiding a button is not security. The API enforces roles.

## Boundaries

- Do not add dependencies without asking.
- Do not edit generated files (src/lib/api/generated).
- Do not touch .env files or commit secrets.
- Do not change files outside the folders named in the task.
- If an endpoint is missing from the generated client, stop and report it. Do not invent it.

## Working style

- For changes touching more than one file, give a short plan first.
- Reuse components in components/shared before creating new ones.
- Finish with a 5-line summary: what changed, what you were unsure about.
