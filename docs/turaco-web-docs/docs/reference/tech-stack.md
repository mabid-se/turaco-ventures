<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 3. Tech stack (frontend)

| Area | Choice | Notes |
|---|---|---|
| Package manager | **npm** | Commit `package-lock.json`; CI uses `npm ci`; pin Node in `.nvmrc` and `engines`; no pnpm or yarn files |
| Framework | Next.js (App Router) + TypeScript (strict) | SSR/ISR for public pages (SEO), client components for admin |
| Styling | Tailwind CSS + shadcn/ui | Design tokens set once in M0; no inline styles (section 13.5) |
| Class helpers | `cn()` (clsx + tailwind-merge), `cva` for variants | Variants are lookups, never ternaries in `className` |
| Data fetching | TanStack Query | Wraps the generated OpenAPI client; lives in the logic layer only |
| API client | Generated from the backend's OpenAPI spec (`openapi-typescript` or Orval) | Re-generate on every API change; never hand-write types for API data |
| Forms | react-hook-form + zod | Same validation rules as the API |
| Tables | TanStack Table (shadcn data-table) | Server-side pagination and filters |
| Auth | Better Auth client | Sessions via cookies; role read from session |
| Dates | date-fns (v4) + `@date-fns/tz` | Single `formatDate` helper; output like `May 12th, 2026` (section 13.4) |
| Unit and component tests | Vitest + React Testing Library + user-event | Strict TDD (section 13.2) |
| API mocking in tests | MSW | The only thing mocked in tests besides time |
| E2E tests | **Maestro** (YAML flows) | Web now, Expo mobile later with the same style of flows; spike in M0 (section 13.8) |
| Lint and format | ESLint (+ jsx-a11y, testing-library, custom rules) + Prettier (+ `prettier-plugin-tailwindcss`) | Rules in section 13 |
| Git hooks | Husky + lint-staged (+ commitlint) | Section 13.3 |
| Rich text | Tiptap or a simple markdown textarea | For destination and trip descriptions (decide in M3) |
| File upload | Direct upload to storage with a presigned URL from the API | Images and receipt photos |
| Hosting | To be verified (see section 11) | Free-tier terms for commercial use must be checked |
| PWA | Web manifest + service worker (next-pwa or Serwist) | Staff install the app on their phone |
