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
- Selectors prefer visible text, so use clear labels and stable accessible names. On web, `text:` (and a bare string) matches only an element's own text, not text in child elements and not `aria-label`. Match an `aria-label` with `id:` (Maestro reads the id, then aria-label, name, title, for, data-testid). Selectors are regular expressions: escape `+ . ( ) ?` (`'WhatsApp, \+92'`).
- Headless runs take `--screen-size 1280x800`; CI uses it so the desktop navigation (lg, 1024 px) shows.
- Start every flow with the start-up guard: `launchApp` (clearState) and the first `extendedWaitUntil` inside `retry` (maxRetries 2), as in `hm01_home_smoke.yaml`. With clearState, Maestro web swaps the browser window and the first check can hit the old one; only the start is retried, so a real failure still fails the flow.
- Browser state persists between flows in a run; use clearState when a flow needs a clean start.

## Steps

1. Put flows in .maestro/<nn>_<feature>/ (for example .maestro/01_home/hm01_home_smoke.yaml) and list new folders in .maestro/config.yaml. Shared steps (login) go in .maestro/utils and are reused with runFlow. Values such as APP_URL come from .maestro/env/env (copy env.example).
2. Run against a local build with seeded test data (the API test database, never production).
3. Name flows with the folder prefix, a number and the journey: `rq01_quote_request.yaml`. One journey per file.
4. Add to CI: smoke flows on every pull request, full flows at the end of a milestone.
5. If Maestro web proves unreliable in CI (M0 spike), record the decision and the fallback in docs/PROGRESS.md.

## Do not

- Depend on test ids unless no visible text works.
- Share data between flows.

## Checklist before finishing

- Flow passes locally and in CI
- No hard-coded waits; use assertVisible
