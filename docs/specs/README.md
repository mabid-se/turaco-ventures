<!-- Extracted from section 14 of docs/requirements-full.md. -->

## 14. Spec-first workflow

**Rule:** every new task starts with a spec file, written from the owner's template, approved by the owner, before any test or code exists.

- **Required sections (the owner's template):** `spec-template.md`, copied to `docs/specs/_TEMPLATE.spec.md` in each repo. Every spec file must contain these ten sections, with these exact headings and in this order. They are the **minimum, not the maximum**:

```
# {{ title }}
## Goal
## Non-goals
## Acceptance criteria
## Affected modules
## API contract
## Data and transaction behavior
## Authorization behavior
## Error behavior
## Observability behavior
## Test evidence
```

- **Never drop or rename a required section.** If one does not apply, keep the heading and write `Not applicable: <reason>` (for example "API contract" in a mockup spec).
- **Extra sections are welcome** wherever they make the spec clearer (suggestions are listed below the table). Put each extra where it reads best, keep the required sections in their order, and keep `Test evidence` last. Keep the whole spec short.
- **Metadata lines under the title** (they are not sections): `Status: draft | approved | implemented`, `Repo: web`, `Related spec: <id or none>`, and `Approved: <date>` once the owner approves (date written like `May 12th, 2026`). The agent drafts the spec as `draft`; the owner approves by changing the status; only then does the TDD loop start.
- **Location and naming:** `docs/specs/<milestone>-<nn>-<slug>.spec.md`, for example `docs/specs/M3-02-hotels-list.spec.md`. The title line is the ID plus a short title (for example `# M3-02 Hotels list`). The ID appears in the branch name and commit messages.
- **Open questions:** unknowns go in an `## Open questions` section (an extra). The agent asks about them in its reply instead of guessing. The section must be empty (or removed) before the owner approves.
- **Size:** one slice per spec, about ten acceptance criteria at most, one to two pages. Short specs save credits because the agent re-reads them often.
- **Traceability:** number the acceptance criteria (`AC-1`, `AC-2`), each in Given / When / Then form. Every criterion has at least one test, and the **Test evidence** section lists them. Commits mention the spec ID.
- **Test evidence is filled in two steps.** Before coding: a table of `AC`, test level, test file and test name (the plan). After the red step: the command and the failing summary. After the green step: the passing summary, plus the results of lint, typecheck and the full test run. For exempt tasks it says `Tests: n/a (reason)`.
- **Changes:** if behavior must change, update the spec first, then the tests, then the code.
- **Cross-repo work:** the API spec is approved and implemented first; the web spec names it under "API contract" and `Related spec`.

**What each required section means in this repo**

| Required section | What goes in (web repo) |
|---|---|
| Goal | One or two sentences: what the slice delivers and for whom |
| Non-goals | What this slice deliberately does not build (stops scope creep) |
| Acceptance criteria | Numbered `AC-n`, Given / When / Then, each testable |
| Affected modules | Routes and their `_components`, `src/app/_components` (layout, shared, ui), `src/hooks`, `src/lib/constants.ts` and other `lib` files, the approved mockup file |
| API contract | The generated client methods used (operation names, request and response types), query and path parameters, and the API spec this depends on. No hand-written types |
| Data and transaction behavior | Query keys and cache invalidation, pagination and filters kept in the URL, form submit behavior, double-submit protection, optimistic updates (only where safe), what is shown versus recomputed (totals always come from the API) |
| Authorization behavior | Which roles see the route, menu item and buttons; redirect and 403 behavior; a reminder that the API is the real gatekeeper |
| Error behavior | Loading, empty and error states; mapping API field errors to form fields; toast messages; handling of 401, 403, 404, 409 and 429; network failure and retry |
| Observability behavior | Error-tracking events, privacy-friendly analytics events, no personal data in logs, no console errors |
| Test evidence | Planned tests mapped to acceptance criteria, then the red and green results (see above) |

Suggested extra sections for web specs: `Open questions`, `Assumptions`, `Mockup reference` (the approved HTML file), `UI states`, `Dependencies` (the API spec this one needs).
