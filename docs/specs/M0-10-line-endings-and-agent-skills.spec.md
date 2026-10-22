# M0-10 Line endings and agent skills

Status: implemented
Repo: web
Related spec: M0-09-agent-mcp-servers
Approved: October 23rd, 2026 (owner instruction in chat: "fix the line-ending problem. and add the suggested skills")

## Goal

Make `npm run format:check` pass on Windows clones. Put every agent skill where Claude Code loads it automatically, and add five skills for the work ahead (design system, registry components, visual checks, accessibility, PR workflow).

## Non-goals

- No change to Prettier rules or to any code, beyond line endings.
- No new dependencies, MCP servers or CI setup (CI is M0-08).
- No rewrite of the existing 15 skills, apart from path references.

## Acceptance criteria

AC-1 (LF in the repo and the working copy)
Given `core.autocrlf=true` on the owner's machine,
When the repo is checked out after this change,
Then text files are LF in the working copy (`.gitattributes` has `* text=auto eol=lf`), and binary files are untouched.

AC-2 (Format check passes)
Given a clean checkout,
When `npm run format:check` runs,
Then it passes.

AC-3 (Skills auto-load)
Given Claude Code,
When a session starts in the repo,
Then all skills (the 15 existing, `ui-prototype` and the 5 new ones) are in `.claude/skills/<name>/SKILL.md`, `.agents/skills` no longer exists, and every doc reference points to the new path.

AC-4 (New skills)
Given the new skills `design-system`, `adopt-registry-component`, `visual-check`, `accessibility-audit` and `pr-workflow`,
When they are read,
Then each has frontmatter (`name`, a `description` that says when to use it), steps, "Do not" rules and a checklist, in the style of the existing skills, and none contradicts `AGENTS.md`.

AC-5 (Repo checks)
Given the changes,
When `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm test` run,
Then all pass.

## Affected modules

`.gitattributes`, `.prettierignore`, `.agents/skills/**` moved to `.claude/skills/**`, five new skill folders in `.claude/skills/`, `docs/README.md`, `docs/reference/project-structure.md`, `docs/SETUP-M0.md`, `docs/PROGRESS.md`.

## API contract

Not applicable: tooling and docs only.

## Data and transaction behavior

Not applicable: no app data.

## Authorization behavior

Not applicable: no routes or roles.

## Error behavior

Not applicable: no runtime code. If renormalizing changed file content beyond line endings, the AC-5 checks would catch it.

## Observability behavior

Not applicable: no runtime code.

## Test evidence

Tests: n/a (configuration and documentation; exempt under `AGENTS.md` workflow rule 3).

| AC | Check | Result |
| --- | --- | --- |
| AC-1 | `git ls-files --eol` shows `w/lf` for text files | Pass. `.gitattributes` has `* text=auto eol=lf`, plus binary rules for images and PDF. `git ls-files --eol`: 105 `w/lf`, 6 empty, 1 binary (PDF). Before: 86 `w/crlf`, 1 `w/mixed`. The index was already LF, so only the working copy changed |
| AC-2 | `npm run format:check` | Pass. `All matched files use Prettier code style!` (it also needed `.claude/settings.local.json` in `.prettierignore`) |
| AC-3 | `ls .claude/skills`; `git grep "\.agents"` | Pass. 21 skills in `.claude/skills` (15 moved with `git mv`, `ui-prototype`, 5 new). Every `name` matches its folder. `.agents/` is gone. `git grep .agents` only finds the deliberate history notes in PROGRESS.md and SETUP-M0.md |
| AC-4 | Read each new skill | Pass. `design-system`, `adopt-registry-component`, `visual-check`, `accessibility-audit`, `pr-workflow`: each has frontmatter, When to use, Steps, Do not and a Checklist |
| AC-5 | lint, typecheck, test | Pass. `lint` exit 0, `typecheck` exit 0, `test` 6 files and 26 tests passed, `format:check` passed |
