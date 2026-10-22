---
name: pr-workflow
description: Branch, commit, update PROGRESS.md and open a pull request for a finished slice. Use when a spec's work is done and checks pass, or when asked to commit, push or open a PR.
---

# Branch, commit and pull request

## When to use

At the start of a slice (branch) and at its end (commit, PROGRESS, PR). Only commit or push when the owner asked for it or the prompt says so.

## Steps

1. Branch from an up-to-date `main`. Name it after the slice ID and title in Title-Case with hyphens, for example `M0-09-Agent-MCP-Servers` or `M3-02-Hotels-List`. One slice per branch.
2. Before committing, run `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm test`. All must pass.
3. Commit with Conventional Commits, scoped to the feature, mentioning the spec ID in the body when useful:
   - `feat(hotels): add list view`
   - `fix(format): keep date-only values from shifting`
   - `chore(deps): ...`, `docs(...)`, `test(...)`
   Keep unrelated changes (dependency moves, line endings, docs) in separate commits.
4. Update the spec: fill Test evidence, and set `Status: implemented` only if every AC passed. Otherwise leave it `approved` and list what failed.
5. Update docs/PROGRESS.md: one line under "Done" (what, spec path), change "Next" if it moved, and add new decisions or known issues.
6. Push with `git push -u origin <branch>`. The pre-push hook runs the full tests.
7. Open the PR with `gh pr create --base main`:
   - Title: the main commit subject
   - Body: Summary (3 to 5 bullets), Spec (path), Test evidence (commands and results), Notes (assumptions, follow-ups), then the attribution line required by the session
8. Reply with the PR URL and a 5-line summary.

## Do not

- Use `--no-verify`, or bypass a failing hook. Fix the cause.
- Force-push to `main`, or commit directly to `main`.
- Commit `.env*` (except `.env.example`), `db.sqlite`, `.playwright-mcp/` or `.claude/settings.local.json`.
- Mark a spec implemented while any check or AC fails.
- Merge the PR yourself unless the owner asks.

## Checklist before finishing

- All four checks green; hooks ran.
- Spec status and Test evidence updated; PROGRESS.md updated.
- PR opened against `main`, with the spec linked.
