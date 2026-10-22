# MCP servers and component registries

Spec: `docs/specs/M0-09-agent-mcp-servers.spec.md`. The client is Claude Code, through the project file `.mcp.json`. Everything here is free and needs no paid key.

## What is configured

| Name | Kind | Use it for | Do not use it for |
| --- | --- | --- | --- |
| `shadcn` | MCP server (`shadcn@4.22.1`) | Search, view and add shadcn components, including from the community registries below | Installing a component that needs a new npm package without the owner's approval |
| `context7` | MCP server (`@upstash/context7-mcp@4.4.4`) | Current docs for Next.js, Tailwind, shadcn, TanStack, Better Auth, date-fns, zod | Replacing the repo's own rules in `AGENTS.md` and `docs/STANDARDS.md` |
| `playwright` | MCP server (`@playwright/mcp@0.0.83`) | Screenshots of mockups and pages at 375 px and 1280 px, quick visual checks | E2E tests (Maestro is the E2E tool) |
| `@tailark` | Registry in `components.json` | Marketing blocks (hero, features, CTA, footer) for public pages | |
| `@magicui` | Registry | Animated effects and components | Most items need `motion` (needs approval) |
| `@aceternity` | Registry | Hero and visual sections | Paid "pro" items; use free ones only |
| `@reui` | Registry | App components and patterns for admin screens | Large index, so searches are slower |

Registry items are third-party ideas. Before anything lands in `src/`, rebuild it to the repo rules (design tokens, no `style` prop, no className ternaries, 200 lines max), check its license and list any new package in the spec for approval.

21st.dev Magic MCP is not used, because its free plan is capped. Browsing 21st.dev by hand for ideas is fine.

## Setup on a new machine

1. Install Node 24 (see `.nvmrc`). Google Chrome must be installed, because Playwright uses the Chrome channel.
2. Open the repo in Claude Code and approve the project servers when asked. Approval is stored in your own `.claude/settings.local.json`, which is not committed. To review it later, run `/mcp`.
3. Check: `claude mcp list` shows `shadcn`, `context7` and `playwright` as `Connected`. The first run downloads the packages, so it can take a minute.

## Optional Context7 key

Context7 works without a key on a lower rate limit. If you hit the limit, create a free key at context7.com and set it as a user environment variable. Never put it in `.mcp.json` or `.env`.

- Windows (PowerShell): `[Environment]::SetEnvironmentVariable("CONTEXT7_API_KEY", "<key>", "User")`, then restart VS Code or the terminal.
- macOS or Linux: add `export CONTEXT7_API_KEY=<key>` to `~/.zshrc` or `~/.bashrc`, then open a new terminal.

`.mcp.json` reads it as `${CONTEXT7_API_KEY:-}`, so an unset variable is fine.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `playwright` cannot find a browser | Install Google Chrome, or run `npx -y playwright@1 install chromium` and add `"--browser", "chromium"` to its args |
| You want to watch the browser | Remove `"--headless"` from the `playwright` args locally (do not commit) |
| A registry is down or gone | Searches skip it. Remove its line from `registries` in `components.json` |
| Context7 says rate limited | Set the optional key (above) |
| On Windows a server fails with an `npx` error | Wrap it: `"command": "cmd", "args": ["/c", "npx", ...]` (not needed on the owner's machine) |

Screenshots and traces go to `.playwright-mcp/`, which is gitignored. When taking a screenshot, leave `filename` empty or start it with `.playwright-mcp/`. A bare name such as `home.png` is saved in the repo root.

## Updating versions

Versions are pinned on purpose. To update one, check the package's release notes, change the version in `.mcp.json`, run `claude mcp list`, and commit as `chore(mcp): bump <name> to <version>`.

## Adding a registry

Find it in the official index (`https://ui.shadcn.com/r/registries.json`), copy its `url` into `registries` in `components.json`, and record why in `docs/PROGRESS.md`.
