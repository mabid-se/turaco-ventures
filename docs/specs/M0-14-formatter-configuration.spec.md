# M0-14 Formatter configuration

Status: implemented
Repo: web
Related spec: M0-01-scaffold-and-tooling, M0-03-api-client-and-query-provider
Approved: October 28th, 2026 (owner request in chat: "please configure the formatter inside the app and line width I would like to 120. fix it.")

Tests: n/a (configuration). Evidence is command output.

## Goal

One formatter setup for the whole app: Prettier at a line width of 120, the Tailwind class sorter configured for Tailwind 4 and this repo's tokens, the editor formatting on save with the same config, and the generated zod schemas file in the same style.

## Non-goals

- Changing ESLint rules, the 200-line limit or any other code rule.
- Formatting prose: `docs`, `.claude/skills` and `AGENTS.MD` stay in `.prettierignore`.
- Formatting generated files with the app's Prettier: `src/lib/api/generated` and `src/types/schemas.ts` stay in `.prettierignore`.
- New dependencies.

## Acceptance criteria

AC-1 (line width)
Given `.prettierrc.json`,
When `npm run format:check` runs,
Then `printWidth` is 120 and every formatted file passes.

AC-2 (Tailwind 4 class sorting)
Given `prettier-plugin-tailwindcss` with `tailwindStylesheet: "./src/app/globals.css"` and `tailwindFunctions: ["cn", "cva"]`,
When Prettier formats a component,
Then token classes such as `bg-card` and `text-card-foreground` sort in Tailwind's order (not first, as unknown classes do), and classes inside `cn()` and `cva()` are sorted too.

AC-3 (editor)
Given VS Code opens the repo,
When a file is saved,
Then it is formatted by the Prettier extension with the repo config (`prettier.requireConfig`), ESLint fixes are applied, a ruler shows column 120, line endings are LF, and the recommended extensions are Prettier, ESLint and Tailwind CSS IntelliSense.

AC-4 (generated schemas style)
Given `npm run generate:type` or `npm run generate:local`,
When `openapi-zod-client` writes `src/types/schemas.ts`,
Then the file uses the repo style (single quotes, no semicolons, trailing commas, two-space indent, width 120).

AC-5 (no regressions)
Given the reformatted repo,
When lint, typecheck and the full test run execute,
Then all pass.

## Affected modules

- `.prettierrc.json`
- `.vscode/settings.json`, `.vscode/extensions.json` (new)
- `scripts/openapi-zod-client/schemas.hbs` (moved from `scripts/openapi-schemas.hbs`), `scripts/openapi-zod-client/.prettierrc.json` (new), `package.json` scripts `generate:type` and `generate:local`, `.prettierignore`
- Every Prettier-formatted file in `src`, the root config files and `tsconfig.json` (one reformat)
- `src/features/system-status/views/ApiStatusView.tsx`: `rounded-pill` to `rounded-full` (found by AC-2)
- `docs/milestones/M0-foundations.md`: adds the M0-14 line (and the M0-03 line now names the generate commands); `docs/STANDARDS.md` (section 13.3) and `AGENTS.MD` (Commands) name the settings.
- `docs/SETUP-M0.md`, `docs/PROGRESS.md`, M0-03 spec and notes, `.claude/skills/api-client-sync/SKILL.md` (paths and the Prettier block)

## API contract

Not applicable: configuration only.

## Data and transaction behavior

Not applicable: configuration only.

## Authorization behavior

Not applicable: configuration only.

## Error behavior

- `openapi-zod-client` formats with its own Prettier 2 and returns the raw output when formatting throws. It finds its config with `prettier.resolveConfig(<-p path>)`, which searches up from that path. With `-p` pointing at a separate file in `scripts/`, the search reached the root `.prettierrc.json`, whose Tailwind plugin needs Prettier 3, so the output stayed unformatted with no error. The template and a plugin-free `.prettierrc.json` therefore share the folder `scripts/openapi-zod-client/`, and `-p` points at the template.

## Observability behavior

Not applicable: configuration only.

## Test evidence

Tests: n/a (configuration). October 28th, 2026:

- AC-1: `npm run format` rewrote 21 files (`src`, `eslint.config.mjs`, `.lintstagedrc.json`, `.mcp.json`, `tsconfig.json`); `npm run format:check`: `All matched files use Prettier code style!`
- AC-2: in `ApiStatusView.tsx` the plugin moved `bg-card`, `border-destructive` and `text-card-foreground` from the front to their Tailwind positions (`flex flex-col items-start gap-4 rounded-xl border border-destructive bg-card p-5 text-card-foreground shadow-sm`). `rounded-pill` stayed in front as an unknown class: `--radius-pill` is defined in `:root`, not in `@theme inline`, so it never was a utility. It became `rounded-full` (the mockups use `rounded-full` 210 times and `rounded-pill` never).
- AC-3: `.vscode/settings.json` and `.vscode/extensions.json` written (manual check in VS Code: save a file and see it formatted).
- AC-4: after the move, `npm run generate:type` wrote `import { z } from 'zod'`, `.object({ status: z.string(), database: z.string(), timestamp: z.string() })` on its own line, two-space indent and no semicolons; before, the output had tabs, double quotes and one 130-character line.
- AC-5: `npm run lint`: 0 problems; `npm run typecheck`: no errors; `npm test`: `Test Files 18 passed (18)`, `Tests 88 passed (88)`.
- Pre-commit fix (October 28th, 2026): the first commit failed in lint-staged because ESLint warned "File ignored because of a matching ignore pattern" for the two generated files (`src/lib/api/generated/schema.d.ts`, `src/types/schemas.ts`) and `--max-warnings=0` counts that warning. `.lintstagedrc.json` now runs `eslint --fix --max-warnings=0 --no-warn-ignored` (same line in `docs/STANDARDS.md`, `docs/SETUP-M0.md` and `docs/requirements-full.md`). Check: ESLint on the 38 staged and changed `.ts`/`.tsx` files exits 0; `vitest related` on them: `Tests 88 passed (88)`.
