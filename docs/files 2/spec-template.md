# Spec: <short title>

> **PROVISIONAL TEMPLATE.** The owner's own spec template did not arrive with the request. This version is a working default. When the owner's template is available, replace this file and `docs/specs/_TEMPLATE.spec.md` in both repos, then update sections 14 (frontend) and 17 (backend) of the requirements documents if the template's sections differ.

| Field | Value |
|---|---|
| ID | `<milestone>-<nn>` (for example `M3-02`) |
| Repo | `web` or `api` |
| Status | `draft` -> `approved` -> `implemented` |
| Milestone file | `docs/milestones/<file>.md` (section name) |
| Requirement refs | Section or feature names from the requirements document |
| Related spec in the other repo | ID, or "none" |
| Owner approval | name, date (for example `May 12th, 2026`) |

## 1. Goal
One or two sentences: what this slice delivers and for whom.

## 2. Scope
**In scope:**
- ...

**Out of scope (do not build):**
- ...

## 3. Actors and permissions
Who can do this (guest, customer, super_admin, sales, operations, accounts) and what each is blocked from.

## 4. Behavior and rules
Numbered, each one testable. Business rules, calculations, validations, state changes.
1. ...

## 5. Contract
**Web repo:** route(s); mockup file in `docs/design/mockups/`; views, hooks, logic and schemas to create (see standards, UI/logic split); loading, empty and error states; generated API client methods used.

**API repo:** endpoint(s) with method and path; request DTO; response DTO; error cases and status codes; roles allowed; Swagger notes; whether `openapi.json` changes.

## 6. Data
Tables and fields touched; migration name; seed data; indexes. (API repo; "none" for web.)

## 7. Acceptance criteria
Use Given / When / Then. Number them so tests can reference them.
- **AC-1:** Given ..., when ..., then ...
- **AC-2:** ...

## 8. Test plan (written before any code)
| AC | Level (unit / component / integration / e2e) | Test file | Test name (reads as a sentence) |
|---|---|---|---|
| AC-1 | | | |

Tests marked "n/a" need a reason (mockup, config, generated code, docs).

## 9. Edge cases and errors
Empty data, invalid input, duplicate submission, permission denied, network failure, very long text, time zones, date boundaries.

## 10. Non-functional
Accessibility, performance, security and privacy points that apply (for example: no price shown to guests; phone numbers visible only to staff).

## 11. Open questions and assumptions
- ...

## 12. Definition of done
- [ ] Spec status is `approved` before any code or test is written
- [ ] Every acceptance criterion has at least one test, written first and seen failing
- [ ] `npm run lint`, `npm run typecheck`, `npm test` pass
- [ ] Standards checklist passed (frontend: section 13.9; backend: section 16.9)
- [ ] Hooks were not bypassed
- [ ] `docs/PROGRESS.md` updated; spec status set to `implemented`
