---
name: tdd-cycle
description: Strict red-green-refactor workflow. Use for every task that adds or changes behavior, after the spec is approved.
---

# TDD cycle

## When to use

Every task with an approved spec in docs/specs/. Exempt only when the spec says
"Tests: n/a" (HTML mockups, config, generated code, shadcn CLI primitives, docs).

## Steps

1. Read the spec. List one test name per acceptance criterion (more for edge
   cases) under "Test evidence" in the spec, before writing any test code. Names read as sentences: "shows an empty state when no hotels exist".
2. Choose the level for each test:
   - pure functions and hooks: Vitest (renderHook for hooks, MSW for the API)
   - views: React Testing Library with plain props, no mocks
   - whole user journeys: a Maestro flow in e2e/maestro
3. RED: write the tests only. Run `npm test -- <file>`. Confirm every new test
   fails for the expected reason (missing behavior, not a typo or bad import).
   Paste the failing summary under "Test evidence"; after GREEN paste the passing one.
4. GREEN: write the least code that makes them pass. No extra features.
5. REFACTOR: tidy with tests green. Apply docs/STANDARDS.md (200 lines, UI and
   logic split, no inline styles, no ternaries in className).
6. Repeat per acceptance criterion. Then run `npm run lint`, `npm run typecheck`
   and `npm test`.

## Rules / Do not

- Never write production code that no failing test demands.
- Never edit a test to make it pass unless the spec changed. If the spec is
  wrong, stop and report.
- Test behavior (what the user sees, what a function returns), not
  implementation details.
- Query by role, label and text. Do not use test ids unless nothing else works.
- Mock only the network (MSW) and time. Do not mock your own modules.
- A bug fix starts with a test that reproduces the bug.
- No it.skip, no .only.

## Checklist before finishing

- Each acceptance criterion maps to at least one passing test
- New tests were seen failing first
- Lint, typecheck and the full test run pass
