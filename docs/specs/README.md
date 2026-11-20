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

**Writing rules (owner, November 18th, 2026; tightened November 20th, 2026)**

A spec is read by the owner, not only by the agent. It must be short, precise and easy to follow. The template stays as it is: the ten required headings, in order, with `Test evidence` last. These rules limit what goes under each heading.

1. **Length.** 60 to 120 lines of text for the whole spec (blank lines not counted). If it needs more, split the slice. Goal: at most 2 sentences. Each acceptance criterion: at most 3 lines. A section that does not apply: one line, `Not applicable: <reason>`.
2. **Plain words.** Short sentences (about 20 words at most), one idea per bullet, no paragraph longer than 3 lines. Explain a technical term in a few words the first time it appears, or avoid it.
3. **Say it once.** Each fact, rule, message or UI text appears in one place. Other sections point to it ("as AC-3") instead of repeating it.
4. **What, not how.** Write what the person (or the frontend) sees and what the test checks. Leave out function signatures, internal helper names, library internals and lists of every file. Affected modules is one short list of modules, routes and changed files.
5. **Small tables over prose** for endpoints, states, roles and error messages: at most 4 columns, a few words per cell. API contract is one table (API: method and path | request | responses; web: operation | request | answers used).
6. **No research trail.** Library internals, version checks, how something was found and long doc-update lists go in one `Assumptions` line or the notes file (`<id>-notes.md`), not in the spec.
7. **Open questions** in plain words with a real example from the site (a page, a person), the options as A / B / C on one line each, and a recommendation. At most 4 lines per question.
8. **Decisions** are one line each in the spec ("Q1 B: the email is remembered in this browser, never in the URL"). The full question, the owner's words and the reasoning go in the notes file.
9. **Test evidence**: one plan row per criterion with short test names. After the build, give the red and green results as summaries (files, counts, the failing reason), not full logs.
10. **Implementation notes** added after the build: at most 5 bullets. Longer stories go in the pull request.
11. **Final read.** Before stopping, read the spec as the owner would: Goal, acceptance criteria and Open questions must make sense in about 5 minutes without opening the code. Count the lines; trim if over 120.
