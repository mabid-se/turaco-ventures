# M0-09 Agent MCP servers and component registries

Status: implemented (verified November 15th, 2026)
Repo: web
Related spec: none
Approved: October 23rd, 2026

## Goal

Before M0-07 starts, give the coding agent three free project-level MCP servers and a set of free component sources, so anyone who clones the repo gets the same setup with no paid keys:

- **shadcn:** search and add components, including from community registries.
- **Context7:** current library docs.
- **Playwright:** browser screenshots of mockups and pages at 375 px and 1280 px.
- **Community registries in `components.json`:** free, open-source shadcn-compatible component libraries the agent can search for ideas. They replace the 21st.dev Magic MCP, whose free plan is capped.

## Non-goals

- No 21st.dev Magic MCP and no 21st.dev registry URLs, because their installs need a key and are capped on the free plan. Browsing 21st.dev by hand for inspiration is still fine.
- No npm dependencies in this slice. All servers run through `npx`. A registry component that needs a new package (for example `motion`) is added later, only by the spec that uses it, with the owner's approval.
- No components are installed now. Registries are configured, not used.
- Playwright MCP is not an E2E test runner. Maestro stays the E2E tool (M0-06), and no Playwright test files or config are added.
- No app code, tokens or mockups. No CI changes. No other MCP servers.

## Acceptance criteria

AC-1 (MCP config)
Given the repo root,
When `.mcp.json` is opened,
Then it defines exactly three servers, `shadcn`, `context7` and `playwright`, each started with `npx` and an exact pinned version (no `@latest`).

AC-2 (No secrets)
Given the optional `CONTEXT7_API_KEY`,
When the committed files are searched,
Then no key is found. `.mcp.json` reads it only as `${CONTEXT7_API_KEY:-}`, so the config still parses and `context7` connects on the free rate limit when the variable is unset.

AC-3 (All servers connect)
Given a fresh clone with the servers approved,
When `claude mcp list` runs in the repo,
Then `shadcn`, `context7` and `playwright` all show `Connected`.

AC-4 (Registries configured)
Given `components.json`,
When the shadcn MCP `get_project_registries` tool runs,
Then it lists `@shadcn` plus `@tailark`, `@magicui`, `@aceternity` and `@reui`, each using the URL from the official shadcn registry index (`ui.shadcn.com/r/registries.json`).

AC-5 (Registries searchable without a key)
Given the configured registries and no API keys,
When the agent searches for "hero" across them with the shadcn MCP,
Then results come back from at least `@tailark`, `@magicui` and `@aceternity`.

AC-6 (Smoke call per server)
Given a fresh agent session,
When the agent makes one read-only call to each server,
Then each call returns a result:
- shadcn: view one `@shadcn` item
- context7: resolve the `next.js` library ID and fetch one docs page
- playwright: open `about:blank` and take a 375 px screenshot

AC-7 (Playwright output is not committed)
Given Playwright MCP writes screenshots and traces,
When a screenshot is taken,
Then the files land in `.playwright-mcp/`, which is in `.gitignore`, and `git status` shows no new tracked files.

AC-8 (Docs and agent guidance)
Given `docs/reference/mcp-servers.md` and `AGENTS.md`,
When a contributor or agent reads them,
Then the doc explains:
- setup and the approval step
- the optional Context7 key on Windows and on macOS/Linux
- what each server and registry is for

And `AGENTS.md` gets an "MCP servers" block of four lines at most. It says:
- use Context7 before coding against Next.js, Tailwind, shadcn or TanStack APIs
- search registries through shadcn MCP for ideas, then rebuild to the repo rules (tokens, no inline styles, no className ternaries, 200 lines) and check the license
- new packages need approval
- use Playwright for screenshots

AC-9 (Repo checks still pass)
Given the changes above,
When `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm test` run,
Then all pass, and the commit goes through the hooks without `--no-verify`.

## Affected modules

- `.mcp.json`: add `context7` and `playwright`, and pin `shadcn`
- `components.json`: add the `registries` block
- `.gitignore`: add `.playwright-mcp/`
- `docs/reference/mcp-servers.md`: new setup and usage guide
- `AGENTS.md`: short MCP servers block
- `docs/PROGRESS.md`: record the slice and the decisions
- Not committed: `.claude/settings.local.json` (already globally gitignored)

## API contract

Not applicable: no `turaco-api` endpoints are used.

## Data and transaction behavior

Not applicable: no app data. The only state is local config. Playwright output goes in a gitignored folder.

## Authorization behavior

- No paid keys. The only key is the optional `CONTEXT7_API_KEY`, kept in the owner's user environment and never in a committed file or `.env`.
- Each developer approves the project servers once in their own Claude Code session (stored in the gitignored `.claude/settings.local.json`).
- Playwright runs isolated (`--isolated`), with no saved browser profile, so it never reuses the owner's logins or cookies.

## Error behavior

- A registry is down or removed: searches skip it and the other registries still work. The doc says how to remove a registry entry.
- First Playwright run with no browser: the doc gives the one-time `npx playwright@<pinned> install chromium` command.
- Context7 rate limit reached: the doc says how to set the optional free key.
- A failed server never blocks lint, tests, hooks or the build, because they don't depend on MCP.

## Observability behavior

Not applicable: no runtime code. Connection health is checked with `claude mcp list` and `/mcp`.

## Owner decisions (October 23rd, 2026)

- Client: Claude Code only, through the project `.mcp.json`.
- Versions: exact pins. No `@latest`.
- ID and branch: `M0-09`, on a new branch `M0-09-Agent-MCP-Servers` off `main`. The uncommitted `shadcn` → devDependencies move goes in as its own `chore` commit.
- Context7 runs with no key unless rate limits become a problem.
- 21st.dev Magic is dropped because its free plan is capped. Free shadcn community registries replace it.

## Registry choice

All four were confirmed on October 23rd, 2026 to serve a public `registry.json` with no key:

| Registry | Why | Watch out |
| --- | --- | --- |
| `@tailark` | Marketing-site blocks (hero, features, CTA, footer) for M1 public pages | |
| `@magicui` | Free, open-source animated effects and components | Many need `motion` (approval needed) |
| `@aceternity` | Hero and visual sections | Has free and paid ("pro") items; use free ones only |
| `@reui` | Free, open-source app components and patterns for the admin side | Large index (about 2.4 MB), so searches are slower |

Not chosen: `@coss`, which is built on Base UI while this repo uses Radix. Others such as `@animate-ui`, `@kokonutui` and `@cult-ui` can be added later in one line each.

## Assumptions

- Plain `npx` works on this Windows machine. `shadcn` already shows `Connected` (checked October 23rd, 2026), so no `cmd /c` wrapper is needed.
- Claude Code loads MCP tool schemas only when they are needed, so three servers add little to each request.
- Install steps and versions are checked against each project's official README at implementation time.
- Registry content is third-party. Every item is reviewed (license, dependencies, repo rules) before it lands in `src/`.

## Open questions

None. The registry list was approved with the spec.

## Test evidence

Tests: n/a (configuration and documentation; exempt under `AGENTS.md` workflow rule 3).

Verification run on October 23rd, 2026 (Node v24.13.1, npm 11.8.0, Windows 11):

| AC | Check | Result |
| --- | --- | --- |
| AC-1 | `.mcp.json` | Pass. `shadcn@4.22.1`, `@upstash/context7-mcp@4.4.4`, `@playwright/mcp@0.0.83` (the latest on npm that day). Playwright runs with `--isolated --headless --output-dir .playwright-mcp` |
| AC-2 | `git grep` for key patterns; no `CONTEXT7_API_KEY` in env | Pass. No matches. Context7 reads `cliOptions.apiKey \|\| process.env.CONTEXT7_API_KEY`, so an empty value means no key, and it answered with the variable unset |
| AC-3 | `claude mcp list` | Partial. `shadcn: ✔ Connected`. `context7` and `playwright`: `⏸ Pending approval`, which is the owner's one-time approval step. Both servers passed AC-6 when started from the exact `.mcp.json` command |
| AC-4 | shadcn MCP `get_project_registries` | Pass. `@shadcn, @tailark, @magicui, @aceternity, @reui` |
| AC-5 | `search_items_in_registries` "hero" | Pass. 1322 hits across the four community registries, for example `@tailark/hero-section-1`, `@reui/hero-1`, `@magicui/hero-video-dialog`, `@aceternity/hero-parallax`; `@shadcn/button` also found |
| AC-6 | Stdio smoke client per server | Pass. Context7 `resolve-library-id("next.js")` gave `/vercel/next.js`, and `query-docs` returned the robots/noindex docs. Playwright `browser_navigate(about:blank)`, `browser_resize(375x812)` and `browser_take_screenshot` all had `isError=false`. shadcn: AC-4 and AC-5 calls |
| AC-7 | Screenshot, then `git status` | Pass, with one rule. With no filename, or a filename under `.playwright-mcp/`, files land in `.playwright-mcp/` (`!! .playwright-mcp/`, ignored). A bare filename (`smoke-375.png`) was written to the repo root, so the rule is recorded in the guide and in skill `ui-prototype` |
| AC-8 | Docs | Pass. `docs/reference/mcp-servers.md` added. `AGENTS.md` block has three lines |
| AC-9 | Repo checks | `lint` pass, `typecheck` pass, `test` pass (6 files, 26 tests). `format:check` fails on 42 files this slice did not touch: `core.autocrlf=true` checks them out with CRLF line endings, which Prettier rejects (a known issue, not caused here). The changed files pass Prettier |

Re-check: November 15th, 2026, on `main` at `9693e5b`, before setting the status to implemented. AC-3 now passes: the owner enabled `context7` and `playwright` (both moved to `enabledMcpjsonServers` in `.claude/settings.local.json`), and `claude mcp list` shows `shadcn`, `context7` and `playwright` all `✔ Connected`. AC-1, AC-2 and AC-4 hold: `.mcp.json` keeps the same pins, no key is committed, `components.json` lists `@tailark`, `@magicui`, `@aceternity` and `@reui`. AC-7: `git status --ignored` shows `!! .playwright-mcp/`. AC-9 now passes in full: since M0-10 (`.gitattributes`, LF) `npm run format:check` is clean, and lint, typecheck and `npm test` (128 files, 687 tests) pass.
