# M0-13 Prefer default Tailwind utilities over arbitrary values

Status: implemented
Repo: web
Approved: October 26th, 2026 (owner in chat: "approved")
Related spec: M0-12-app-design-tokens (tokens in `globals.css`), M0-11-m1-mockups (the screens refactored here)
Tests: test-first for the two guard tests below; the mockup class changes themselves are a mockup task (validated by a computed-style comparison)

## Goal

Make every Tailwind class in the codebase use a default utility or a named design token instead of an arbitrary value (`w-[...]`, `text-[...]`, `bg-[#...]`, `min-[...]:`), so screens stay consistent, the mockups hand off cleanly to the app, and future agents (Claude Code, GitHub Copilot) follow one written rule that a test enforces.

## Non-goals

- No visual change. Every refactored element keeps exactly the same computed styles.
- No change to state variants (`data-[state=open]:`, `aria-[current=page]:`, `group-data-[state=x]/name:`, `has-[...]:`, `group-has-[...]/name:`). AGENTS.md requires them for styling state; they are selectors, not arbitrary values.
- No new dependency (for example an ESLint Tailwind plugin); the rule is enforced by a Vitest test.
- No change to colour, font, radius or shadow tokens, and no other cleanup in the touched files.
- No change to `src/lib/api/generated`.

## Audit (October 26th, 2026)

`src/` has no arbitrary values (the app is still scaffolding). The HTML mockups in `docs/design/mockups/` have 463 arbitrary values (37 distinct) and 13 arbitrary variants, plus 1,106 state variants that stay. No `bg-[#...]` or other hex colour is used anywhere.

| Today | Uses | Replacement | Kind |
| --- | --- | --- | --- |
| `aspect-[4/3]`, `aspect-[16/10]`, `aspect-[4/5]`, `aspect-[16/9]`, `aspect-[8/5]` | 91 | `aspect-4/3`, `aspect-16/10`, `aspect-4/5`, `aspect-video`, `aspect-8/5` | Default |
| `min-h-[24rem]`, `[34rem]`, `[38rem]`, `[40rem]`, `[46rem]`; `min-w-[28rem]`, `[36rem]`; `before:left-[1.3125rem]` | 8 | `min-h-96`, `min-h-136`, `min-h-152`, `min-h-160`, `min-h-184`; `before:left-5.25` (the spacing scale) | Default |
| `grid-cols-[minmax(0,1fr)_minmax(0,1fr)]` | 1 | `grid-cols-2` (the same template) | Default |
| `tracking-[0.14em]` (section eyebrows, footer headings) | 92 | `tracking-eyebrow` (`--tracking-eyebrow: 0.14em`) | New token |
| `tracking-[0.16em]` (logo tagline) | 10 | `tracking-tagline` (`--tracking-tagline: 0.16em`) | New token |
| `text-[0.6875rem]` (11 px, logo tagline and small labels) | 22 | `text-2xs` (`--text-2xs: 0.6875rem`) | New token |
| `text-[0.9375rem]` (15 px, header navigation; the button text size) | 10 | `text-ui` (`--text-ui: 0.9375rem`) | New token |
| `h-(--header-height)` | 10 | `h-header` (`--spacing-header: var(--header-height)`) | New token |
| `top-[calc(var(--header-height)+1.5rem)]` (sticky side columns) | 4 | `top-header-offset` (`--spacing-header-offset: calc(var(--header-height) + 1.5rem)`) | New token |
| `max-h-[62dvh]`, `sm:max-h-[68dvh]` (photo viewer image) | 152 | `max-h-photo`, `sm:max-h-photo-lg` (`--spacing-photo: 62dvh`, `--spacing-photo-lg: 68dvh`) | New token |
| `max-h-[92dvh]`, `sm:max-h-[90dvh]` (quick-quote sheet and dialog) | 6 | `max-h-sheet`, `sm:max-h-dialog` (`--spacing-sheet: 92dvh`, `--spacing-dialog: 90dvh`) | New token |
| `min-[380px]:` (logo tagline shows from 380 px) | 10 | `xs:` (`--breakpoint-xs: 23.75rem`, which is 380 px) | New token |
| `auto-rows-[8.5rem]`, `[11rem]`, `[14rem]` (photo tile grids) | 6 | `auto-rows-tile-sm`, `auto-rows-tile`, `auto-rows-tile-lg` | New utility |
| `grid-cols-[1.4fr_1fr_1fr_1.2fr]` (footer) | 10 | `grid-cols-footer` | New utility |
| `grid-cols-[minmax(0,1fr)_20rem]`, `_22rem]`, `_24rem]` (main column and side column) | 5 | `grid-cols-main-aside-sm`, `grid-cols-main-aside`, `grid-cols-main-aside-lg` | New utility |
| `grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]` (landing reviews: photo and text) | 1 | `grid-cols-feature` | New utility |
| `grid-cols-[minmax(0,20rem)_minmax(0,1fr)]` (destinations filter bar) | 1 | `grid-cols-filter-bar` | New utility |
| `grid-cols-[4.5rem_minmax(0,1fr)]` (itinerary timeline: time and text) | 24 | `grid-cols-time-row` | New utility |
| `grid-cols-[2.75rem_minmax(0,1fr)]` (itinerary: day marker and text) | 3 | `grid-cols-marker-row` | New utility |
| `grid-cols-[15rem_minmax(0,1fr)]` (itinerary day tabs and panel) | 3 | `grid-cols-tabs-panel` | New utility |
| `[scrollbar-width:none]` (scrolling tab rows) | 4 | `scrollbar-none` | New utility |
| `[&::-webkit-details-marker]:hidden` (itinerary accordion) | 3 | `details-marker:hidden` (`@custom-variant details-marker`) | New variant |

Tokens go into `@theme inline` in `src/app/globals.css`; multi-value layouts (grid templates, auto rows, scrollbar) become named `@utility` blocks there, because Tailwind v4 has no theme namespace for them. The mockups get the same theme, utilities and variant through the existing Tailwind bridge in `docs/design/mockups/mockup.js`, so the class names match the app. Values come from the current classes, so nothing changes visually.

## Acceptance criteria

AC-1 (Guard: no arbitrary values)
Given every class in `src/**/*.{ts,tsx,css}` (except `src/lib/api/generated`) and `docs/design/mockups/*.html`,
When the new test `src/app/tailwind-conventions.test.ts` scans them,
Then it finds no arbitrary value (`-[...]`, `-(--...)` or a bare `[property:value]` class) and no arbitrary breakpoint or selector variant (`min-[...]:`, `max-[...]:`, `[&...]:`, `[@media...]:`); state variants are allowed; any remaining exception must be listed, with its reason, in the test's allowlist.

AC-2 (Tokens and utilities in globals.css)
Given `src/app/globals.css`,
When the extended `src/app/globals.test.ts` reads it,
Then `@theme inline` defines `--tracking-eyebrow`, `--tracking-tagline`, `--text-2xs`, `--text-ui`, `--spacing-header`, `--spacing-header-offset`, `--spacing-photo`, `--spacing-photo-lg`, `--spacing-sheet`, `--spacing-dialog` and `--breakpoint-xs` with the values in the audit table, and the file defines the named utilities and the `details-marker` variant.

AC-3 (Mockup bridge mirrors the app)
Given `docs/design/mockups/mockup.js`,
When the test compares it with `globals.css`,
Then every token, utility and custom variant added in AC-2 has the same name and value in the bridge, so a class works the same in a mockup and in the app.

AC-4 (Mockups refactored, nothing looks different)
Given every mockup screen (`index.html`, `m1-01` to `m1-08`, `m1-10`, `m1-11`),
When the classes are replaced as in the audit table,
Then a scripted comparison of the computed styles of every element, before and after, at 375, 1280 and 2560 px in light and dark, open dialogs and preview states included, finds no difference; and the existing scripted checks (254) still pass.

AC-5 (Rules documented for agents)
Given `AGENTS.md`,
When an agent reads the styling rules,
Then they say: prefer default utilities; if none fits, use or add a design token or named utility in `src/app/globals.css` (mirrored in `mockup.js` for mockups); no arbitrary values except the state variants and the listed exceptions; the guard test enforces it. `README.md` points to this rule in one line, and `docs/design/DESIGN.md` lists the new tokens and utilities.

AC-6 (Repo checks)
Given the finished change,
When `npm run lint`, `npm run typecheck`, `npm test` and `npm run format:check` run,
Then all pass.

## Affected modules

- `src/app/globals.css` (tokens in `@theme inline`, `@utility` blocks, one `@custom-variant`)
- `src/app/globals.test.ts` (AC-2, AC-3) and new `src/app/tailwind-conventions.test.ts` (AC-1)
- `docs/design/mockups/mockup.js` (bridge), every mockup HTML file (class names only), `docs/design/DESIGN.md`
- `AGENTS.md`, `README.md`, `docs/PROGRESS.md`, `docs/milestones/M0-foundations.md` (slice line) and this spec

## API contract

Not applicable: styling only.

## Data and transaction behavior

Not applicable: no data.

## Authorization behavior

Not applicable: no routes or roles change.

## Error behavior

Not applicable: no runtime behavior changes. The guard test fails with the file, the class and the rule it breaks.

## Observability behavior

Not applicable: no runtime code.

## Assumptions

- Tailwind v4 (app and the mockups' browser build 4.3.3) accepts fractional aspect ratios (`aspect-4/3`), spacing multiples such as `min-h-152` and `left-5.25`, named `--spacing-*`, `--tracking-*`, `--text-*` and `--breakpoint-*` theme tokens, `@utility` and `@custom-variant`. The computed-style comparison (AC-4) proves each replacement; if one does not render identically, it becomes a named utility instead.
- A `--text-*` token without a line-height keeps the inherited line height, as the arbitrary `text-[...]` did.

## Open questions

None. Copilot instructions: the owner approved the spec without asking for a `.github/copilot-instructions.md`, so the rule lives in `AGENTS.md` (which current Copilot versions read) with a pointer in `README.md`.

## Revision 1: font sizes on the even scale (owner, October 27th, 2026)

Owner instruction in chat: "you added text-ui that's 15 px, can we make it text-base or text-sm ... we don't use 19px 17px 15px 13px 11px anywhere in the app."

Audit at the 16 px base size: 15 px in `text-ui` (header navigation, 10 uses), in the default `.ui-button` and in `.ui-table` (`mockup.css`); 11 px in `text-2xs` (logo tagline and the best-season month initials, 22 uses). No 13, 17 or 19 px. Headings are fluid between even sizes (44 to 80, 36 to 56, 30 to 44 px; `text-h3` 20 px) and stay. On 2K and wider screens the whole scale grows with the root size, as approved in M0-07.

Decision: `text-ui` becomes `text-sm` (14 px), the same size shadcn uses for Button, Table and navigation, so the mockups match the app at handoff; the default `.ui-button` and `.ui-table` text become 0.875rem (14 px); large buttons stay 1rem (16 px). `text-2xs` becomes `text-xs` (12 px). The `--text-ui` and `--text-2xs` tokens are removed from `globals.css` and `mockup.js`.

AC-7 (Revision 1: no odd font sizes)
Given `src/app/globals.css`, `docs/design/mockups/mockup.css`, `mockup.js` and every mockup,
When the tests read the fixed font sizes and the classes,
Then no font size or text token is 11, 13, 15, 17 or 19 px at the 16 px base, `text-ui` and `text-2xs` are neither defined nor used, and only the elements named above change size (computed-style comparison); the header, buttons and tables still fit at 375, 768, 1280 and 2560 px with no sideways scroll.

## Revision 2: neutral names and canonical classes (owner review, October 27th, 2026)

Owner findings: the viewport-height tokens are named after where they are used (`--spacing-photo`, `--spacing-photo-lg`, `--spacing-sheet`, `--spacing-dialog`), so reusing the same height elsewhere would read wrongly; and the editor's Tailwind check (`suggestCanonicalClasses`) flags classes such as `aria-[current=true]:opacity-100` (canonical `aria-current:opacity-100`) and `has-[:checked]:border-foreground` (canonical `has-checked:border-foreground`).

Audit with Tailwind's own engine (`canonicalizeCandidates` from the installed tailwindcss 4.3.3, loading `src/app/globals.css`): 199 uses of 11 classes have a canonical form, all in the mockups: `aria-[current=true]:` to `aria-current:` (156), `has-[:checked]:` to `has-checked:` (26), `group-aria-[current=true]/dot:` to `group-aria-current/dot:` (8), `has-[:focus-visible]:` to `has-focus-visible:` (9). `src/` has none.

The same naming problem applies to other tokens and utilities from this spec. Proposal, keeping every value (no visual change):

| Today (uses) | Proposed | Why |
| --- | --- | --- |
| `max-h-photo` 62dvh (76), `max-h-photo-lg` 68dvh (76), `max-h-dialog` 90dvh (3), `max-h-sheet` 92dvh (3) | Option A (recommended): a viewport scale `max-h-viewport-sm` (62dvh), `-md` (68dvh), `-lg` (90dvh), `-xl` (92dvh). Option B: value names `max-h-dvh-62`, `-68`, `-90`, `-92` | A keeps a small fixed set (a scale), B allows any number and drifts towards arbitrary values |
| `grid-cols-time-row` 4.5rem (24), `grid-cols-marker-row` 2.75rem (3), `grid-cols-tabs-panel` 15rem (3), `grid-cols-filter-bar` up to 20rem (1) | `grid-cols-start-18`, `grid-cols-start-11`, `grid-cols-start-60`, `grid-cols-start-80`: a fixed first column on the spacing scale, then the rest | One pattern instead of four component names; the number reads like `w-18` |
| `grid-cols-main-aside-sm` 20rem (1), `grid-cols-main-aside` 22rem (3), `grid-cols-main-aside-lg` 24rem (1) | `grid-cols-end-80`, `grid-cols-end-88`, `grid-cols-end-96`: the rest, then a fixed last column | Same pattern as `start`, mirrored |
| `auto-rows-tile-sm` 8.5rem (2), `auto-rows-tile` 11rem (3), `auto-rows-tile-lg` 14rem (1) | `auto-rows-34`, `auto-rows-44`, `auto-rows-56` (spacing scale) | Reads like `h-34`; works for any grid |
| `grid-cols-footer` 1.4fr 1fr 1fr 1.2fr (10), `grid-cols-feature` 1.1fr 1fr (1) | Keep, or replace with the defaults `grid-cols-4` and `grid-cols-2` (a small visual change: equal columns) | Ratios have no neutral name; owner's choice |
| `tracking-eyebrow` (92), `tracking-tagline` (10); `h-header`, `top-header-offset`; `scrollbar-none`, `details-marker:` | Keep | Typography roles of the type scale (like `text-h1`); the header ones are the header height itself; the last two say what they do |

AC-8 (Revision 2: canonical classes)
Given every class in `src/` and the mockups,
When a new test asks Tailwind's design system (`__unstable__loadDesignSystem` and `canonicalizeCandidates` from the installed `tailwindcss`, no new dependency) for each class's canonical form,
Then every class is already canonical, so the editor shows no `suggestCanonicalClasses` warnings.

AC-9 (Revision 2: neutral names)
Given the tokens and utilities in `globals.css` and `mockup.js`,
When revision 2 is applied with the owner's choices from the table above,
Then no token or utility is named after a single component (except those kept above), the tests, `AGENTS.md` and `DESIGN.md` use the new names, and the computed styles of every element stay the same (unless the owner chooses the default grids for the footer and feature rows).

Note: `__unstable__loadDesignSystem` is marked unstable by Tailwind; if a Tailwind update changes it, the AC-8 test needs a small update.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/app/tailwind-conventions.test.ts` | `no arbitrary values or arbitrary variants in src and the mockups` |
| AC-1 | Unit | `src/app/tailwind-conventions.test.ts` | `state variants are allowed` and `every exception in the allowlist is still needed` |
| AC-2 | Unit | `src/app/globals.test.ts` | `@theme inline defines the spacing, text, tracking and breakpoint tokens` and `globals.css defines the layout utilities and the details-marker variant` |
| AC-3 | Unit | `src/app/globals.test.ts` | `mockup.js bridges the same tokens, utilities and variants` |
| AC-4 | Scripted browser check | scratch CDP script | computed styles before and after, every element, 375, 1280 and 2560 px, light and dark; plus the 254 existing checks |
| AC-5 | Review | `AGENTS.md`, `README.md`, `DESIGN.md` | rule text present |
| AC-6 | Repo checks | `npm run lint`, `typecheck`, `test`, `format:check` | all pass |

Order: write the AC-1, AC-2 and AC-3 tests first and confirm they fail for the right reason (arbitrary values present; tokens missing), then change `globals.css` and `mockup.js`, then the mockups, then the docs.

### Results (October 26th, 2026)

Red: `npm test -- src/app/tailwind-conventions.test.ts src/app/globals.test.ts` failed 4 tests for the right reasons: 476 arbitrary classes found (the audit's 463 values and 13 variants), and `--tracking-eyebrow` and the first utility missing in `globals.css` and in `mockup.js`.

Green:

| AC | Check | Result |
| --- | --- | --- |
| AC-1 | `tailwind-conventions.test.ts`: no arbitrary values or arbitrary variants in `src/` and the 11 mockup files; state variants allowed; the allowlist is empty | Pass |
| AC-2 | `globals.test.ts`: the 11 tokens in `@theme inline`, the 13 named utilities and the `details-marker` variant in `globals.css` | Pass |
| AC-3 | `globals.test.ts`: `mockup.js` bridges the same tokens, utilities and variant | Pass |
| AC-4 | 476 class replacements (every mapping used). Computed styles of every element (21 properties, `::before` and the summary marker) on all 11 screens at 375, 390, 640, 1280 and 2560 px, light and dark, dialogs closed and open: 132 snapshots, 0 differences (two baselines before the change also had 0 differences, so the comparison has no noise). All 254 scripted checks pass. The app and the mockups' browser build both use Tailwind 4.3.3 | Pass |
| AC-5 | `AGENTS.md` styling rules, `README.md` pointer, `DESIGN.md` type scale and layout token table | Pass |
| AC-6 | `npm run lint`, `npm run typecheck`, `npm test` (40 of 40, 8 files), `npm run format:check`, and `npm run build` (compiles the new `@utility` and `@custom-variant` blocks) | Pass |

Remaining exceptions: none. The allowlist in `tailwind-conventions.test.ts` is empty; state variants (`data-[...]:`, `aria-[...]:`, `group-data-[...]/name:`, `has-[...]:`, `group-has-[...]/name:`) remain by design.

Limits of the guard: it reads `class` and `className` attributes, string literals inside `cn()`, `cva()` and `clsx()`, and `@apply`. Class names built from variables elsewhere are not seen, so reviews still apply the rule.

While validating, two older scripted checks in the scratch suite were fixed (the pages were fine): the carousel counter check now ignores line breaks that Prettier adds inside the counter text (it still renders "3 / 4"), and the keyboard-focus check waits for the fade-in to finish.

### Revision 1 results (October 27th, 2026)

Red: three new tests failed for the right reasons: `--text-2xs` (11 px) and `--text-ui` (15 px) in `globals.css`, two 15 px `font-size` rules in `mockup.css`, the tokens still bridged in `mockup.js`, and 32 `text-ui` and `text-2xs` classes in the mockups.

| AC | Check | Result |
| --- | --- | --- |
| AC-7 | `globals.test.ts`: no font size or text token in `globals.css` or `mockup.css` is 11, 13, 15, 17 or 19 px; `--text-ui` and `--text-2xs` defined nowhere. `tailwind-conventions.test.ts`: no `text-ui` or `text-2xs` class | Pass |
| AC-7 | 32 classes replaced (10 `text-ui` to `text-sm`, 22 `text-2xs` to `text-xs`); `.ui-button` and `.ui-table` text 0.875rem. Computed styles: the only font-size changes are 15 to 14 px and 11 to 12 px (17.5 and 15 px on 2560 px screens, where the root size grows); the only other changes are widths and heights that follow from them | Pass |
| AC-7 | 254 scripted checks pass; no sideways scroll at 375, 768, 1280 and 2560 px in light and dark; header navigation and tagline fit | Pass |
| AC-5 | `AGENTS.md` (even font scale rule; `text-2xs` and `text-ui` removed from the token list), `DESIGN.md` (type scale and layout table), `docs/PROGRESS.md` | Pass |
| AC-6 | `npm run lint`, `typecheck`, `test` (43 of 43), `format:check` | Pass |

### Revision 2 results (October 27th, 2026)

Owner approval in chat: "approved jump ahead", without picking options, so the recommended ones apply: option A for the viewport heights (`max-h-viewport-sm` to `-xl`), the `grid-cols-start-*`, `grid-cols-end-*` and `auto-rows-*` renames, and `grid-cols-footer` and `grid-cols-feature` kept (no visual change).

Red: 7 tests failed for the right reasons: 11 non-canonical classes (199 uses) found by Tailwind's engine, the viewport tokens and the functional utilities missing in `globals.css` and `mockup.js`, and the old names still defined.

| AC | Check | Result |
| --- | --- | --- |
| AC-8 | `src/app/tailwind-canonical.test.ts`: every class in `src/` and the mockups is already canonical according to Tailwind's design system loaded from `globals.css` (199 uses replaced: `aria-current:` 156, `has-checked:` 26, `group-aria-current/dot:` 8, `has-focus-visible:` 9) | Pass |
| AC-9 | `globals.test.ts`: `--spacing-viewport-sm` to `-xl`; `@utility grid-cols-start-*`, `grid-cols-end-*` and `auto-rows-*` (a number on the spacing scale) in `globals.css` and `mockup.js`; the component names gone. `tailwind-canonical.test.ts`: `grid-cols-start-18`, `grid-cols-end-80`, `auto-rows-44` and `max-h-viewport-sm` compile to the expected CSS | Pass |
| AC-9 | 200 class renames in the mockups (`max-h-viewport-*` 158, `grid-cols-start-*` 31, `grid-cols-end-*` 5, `auto-rows-*` 6). Computed styles of every element, 132 snapshots: 0 differences | Pass |
| AC-5 | `AGENTS.md` (name by size or pattern; canonical form, with the test), `DESIGN.md` (layout table), `docs/PROGRESS.md` | Pass |
| AC-6 | 254 scripted checks pass; `npm run lint`, `typecheck`, `test` (48 of 48, 9 files), `format:check` | Pass |

Shared test helpers: `src/test/tailwind-sources.ts` (files and class reading, used by both convention tests) and `src/test/tailwind-design-system.ts` (Tailwind's design system from `globals.css`).

Notes: `canonicalizeCandidates` changes the design system's internal state (afterwards `candidatesToCss` prints `var()` references), so the compile test loads a fresh one; the canonical test checks one class at a time, because several classes can be merged into one canonical class, and has a 30-second limit.

