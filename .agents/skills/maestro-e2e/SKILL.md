---
name: maestro-e2e
description: Write or fix a Maestro end-to-end flow for the web app. Use for the M0 spike, smoke flows and M7 full flows.
---

# Maestro E2E

## When to use

Whole user journeys (login, send a quote request, create a quotation). Not for logic that a unit test can cover.

## Facts (verified from the Maestro docs)

- Web support is beta, Chromium only, fixed viewport and en-US locale. You cannot check phone widths here.
- A web flow starts with `url: <address>` instead of `appId`, then `---`, then steps (launchApp, tapOn, inputText, assertVisible).
- Selectors prefer visible text, so use clear labels and stable accessible names.
- Browser state persists between flows in a run; use clearState when a flow needs a clean start.

## Steps

1. Put flows in e2e/maestro. Shared steps (login) go in e2e/maestro/subflows and are reused with runFlow.
2. Run against a local build with seeded test data (the API test database, never production).
3. Name flows after the journey: `quote-request.yaml`. One journey per file.
4. Add to CI: smoke flows on every push, full flows at the end of a milestone.
5. If Maestro web proves unreliable in CI (M0 spike), record the decision and the fallback in docs/PROGRESS.md.

## Do not

- Depend on test ids unless no visible text works.
- Share data between flows.

## Checklist before finishing

- Flow passes locally and in CI
- No hard-coded waits; use assertVisible
