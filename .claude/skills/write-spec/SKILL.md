---
name: write-spec
description: Draft a spec file from docs/specs/_TEMPLATE.spec.md before any test or code. Use at the start of every task, and again when behavior must change.
---

# Write a spec (web)

## When to use

Every new task, and every behavior change. No spec, no work.

## Steps

1. Read AGENTS.md, docs/STANDARDS.md, the milestone file named in the task and docs/specs/_TEMPLATE.spec.md.
2. Create docs/specs/<id>-<slug>.spec.md (for example M3-02-hotels-list.spec.md). Title line: `# <id> <short title>`.
3. Under the title add metadata lines: `Status: draft`, `Repo: web`, `Related spec: <API spec id or none>`.
4. Keep the ten required headings exactly, in this order, and `## Test evidence` last. If one does not apply write `Not applicable: <reason>`.
5. Fill each section for the web repo:
   - Goal: one or two sentences. Non-goals: what this slice will not build.
   - Acceptance criteria: numbered AC-1, AC-2 in Given / When / Then form, about ten at most, each testable.
   - Affected modules: routes and their _components, src/app/_components (layout, shared, ui), src/hooks, src/lib/constants.ts, the approved mockup file.
   - API contract: generated client operations used (names, request, response). No hand-written types.
   - Data and transaction behavior: query keys, invalidation, URL state, double-submit protection. Totals always come from the API.
   - Authorization behavior: which roles see the route, menu item and buttons; redirect and 403 behavior.
   - Error behavior: loading, empty, error states; field error mapping; 401, 403, 404, 409, 429; network failure.
   - Observability behavior: error-tracking events, analytics events, no personal data in logs.
   - Test evidence: a plan table (AC, level, file, test name). Red and green results come later.
6. Add extra sections when useful: Open questions, Assumptions, Mockup reference, UI states, Dependencies.
7. Put unknowns under `## Open questions` and ask them in your reply. Never guess.
   Each question: plain words, a real example (a page, a person), options A / B / C on one line each, a recommendation.
8. Stop. Do not write tests or code. The owner changes the status to `approved`.

## Rules / Do not

- Follow the writing rules in docs/specs/README.md (owner, November 20th, 2026): 60 to 120 lines of text, plain short sentences, say each thing once, what not how, small tables over prose, no research trail (that goes in `<id>-notes.md`), one-line decisions.
- Do not drop, rename or reorder required headings.
- One slice per spec. If it needs more than about ten criteria, split it.
- Dates in the spec are written like May 12th, 2026.

## Checklist before finishing

- All ten headings present, Test evidence last
- Every AC is testable and has a planned test
- Open questions listed in the reply
- 120 lines of text or fewer (blank lines not counted); no fact or UI text repeated in two sections
- Read as the owner: Goal, criteria and questions make sense in about 5 minutes
