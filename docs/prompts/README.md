# Prompts for the agent (turaco-web)

Copy a prompt into a **fresh chat** in VS Code (Copilot agent mode or Antigravity). Fill the `<...>` parts. One prompt, one task, one chat. After the agent answers, read its reply, fix the spec or the prompt if something is off, and only then move on.

## The order of work in M0 (both repos)

| Step | Repo      | What                                                              | Why this order                                           |
| ---- | --------- | ----------------------------------------------------------------- | -------------------------------------------------------- |
| 1    | api       | Prompt 0, then Prompt 1 (M0-01 verification)                      | Proves the setup works                                   |
| 2    | web       | Prompt 0, then Prompt 1 (M0-01 verification)                      | Proves the setup works                                   |
| 3    | api       | M0-02, M0-03, M0-04 (config, database, errors)                    | Independent of the web repo                              |
| 4    | web       | M0-02 (format helpers) and M0-07 (design system, mockups)         | Independent of the API; can run while step 3 runs        |
| 5    | api       | M0-05 (Swagger and OpenAPI export), M0-06 (health endpoint)       | Produces `openapi.json`                                  |
| 6    | web       | M0-03 (API client)                                                | Needs `openapi.json` and the health endpoint from step 5 |
| 7    | web       | M0-04 (layouts), M0-05 (shared components), M0-06 (Maestro spike) | Need the design system from step 4                       |
| 8    | api + web | API M0-07, web M0-08 (CI and deploy)                              | Last, because they check everything                      |

The general rule for every later milestone is in `docs/milestones/README.md` under "Which repo first".

## Prompt 0: orientation (read-only, run once per repo)

This tells the agent what the project is and what we will do. It changes no files.

```
You are working on turaco-web, the Next.js web app (public website, customer account and admin panel) for Turaco Ventures, a domestic tourism company in Pakistan (school, college and university trips, family, honeymoon and corporate trips, plus transport and hotel bookings). I am the owner and a frontend developer, new to backend work.
Read in this order: AGENTS.md, docs/PROGRESS.md, docs/milestones/README.md, docs/milestones/M0-foundations.md, docs/specs/README.md, docs/reference/overview-and-decisions.md. Skim docs/STANDARDS.md.
Do not change any file and do not write code.
Reply with:
1. Five lines: what the product is, who uses it, and how the two repos (turaco-api and turaco-web) work together.
2. The milestones M0 to M7 in one line each, and the one we are in.
3. Our working rules in five bullets.
4. The M0 slices in the order you would do them, marking those that depend on the other repo.
5. Anything in this repo that differs from docs/SETUP-M0.md. Check by running: node -v, npm -v, npm run lint, npm run typecheck, npm test, and by reading package.json scripts.
6. At most five questions you need answered before M0-02.
```

## Prompt 1: verify the manual setup (slice M0-01)

```
Read AGENTS.md, docs/STANDARDS.md, docs/SETUP-M0.md and docs/specs/_TEMPLATE.spec.md. Use skill write-spec.
Draft docs/specs/M0-01-scaffold-and-tooling.spec.md. I did this setup by hand, so the spec is a verification spec with "Tests: n/a (configuration)". Its acceptance criteria are the checks in section "Proof checklist" of docs/SETUP-M0.md (the agent also proves that a file longer than 200 lines is rejected by lint). I approve this spec now: set Status to approved and write today's date as the approval date.
Then run every check and paste the real output under Test evidence. For the bad-commit checks, create the bad file, try to commit, record the message, then remove the file and run git reset. Never use --no-verify.
Fix only configuration problems you find, and list each fix. Do not add dependencies or features.
Set Status to implemented only if every check passes; otherwise leave it approved and list what failed. Update docs/PROGRESS.md and commit on a branch named chore/m0-01-scaffold with a Conventional Commit message.
```

## Prompt A, B and C (every other slice)

**Prompt A: write the spec**

```
Read AGENTS.md, docs/STANDARDS.md, docs/milestones/<milestone file> and docs/specs/_TEMPLATE.spec.md.
Use skill write-spec. Draft docs/specs/<id>-<slug>.spec.md for: <one slice, one sentence>.
Fill every required section of the template (same headings, same order). Add extra sections when useful.
Put unknowns under "Open questions" and ask me about them in your reply instead of guessing.
Do not write tests or code.
```

Read the draft, answer the questions, then change `Status: draft` to `Status: approved` yourself.

**Prompt B: implement (after the spec is approved)**

```
Read AGENTS.md and docs/specs/<file>. Use skills tdd-cycle and ui-logic-split (plus <others>).
Implement strictly test first: failing tests, then minimum code, then refactor.
Only change <folders>. No new dependencies. Follow the pattern in <example file>.
Before replying run npm run lint, npm run typecheck and npm test.
Reply with: a 5-line summary, the tests (red then green) and anything you assumed.
```

**Prompt C: change or fix**

```
Read docs/specs/<file>. Change: <one thing>. Update the spec first, then the tests, then the code.
```

If the agent goes wrong: revert to the last commit, tighten the spec or the prompt, start a fresh chat. If the same mistake happens twice, add one line to `AGENTS.md` or the relevant skill.

## The M0 slices for Prompt A (web)

Use these as the one-sentence slice. Suggested order is in the table at the top; the `Needs` column says what must exist first.

| Slice                               | One sentence for Prompt A                                                                                                                                                                                                             | Needs                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| M0-02-format-helpers                | Pure helpers in src/lib/format: formatDate, formatCalendarDate, formatPKR and slugify, with every required test listed in skill date-money-format, and a MoneyText component only if the spec asks                                    | nothing                                                        |
| M0-07-design-system-and-m1-mockups  | Create docs/design/DESIGN.md and mockup.css from the brand inputs I give you, then the batch 1 mockups listed in docs/reference/mockup-brief.md (skill html-mockup; tests n/a). Ask me for the logo, colors and fonts before starting | brand inputs from you                                          |
| M0-03-api-client-and-query-provider | Make npm run api:sync and api:generate work; add the openapi-fetch wrapper in src/lib/api with one error mapper, the TanStack Query provider, MSW test setup and one sample page that calls the health endpoint through a hook        | API M0-05 and M0-06 done, openapi.json committed in turaco-api |
| M0-04-layout-shells                 | Public layout (header, footer, WhatsApp floating button), admin layout (sidebar and topbar) and account layout, built from shadcn components and the design tokens, with no data                                                      | M0-07 approved                                                 |
| M0-05-shared-components             | PageHeader, DataTable (TanStack Table), MoneyText, StatusBadge, EmptyState, ConfirmDialog and FormField wrappers, each a view with tests using plain props                                                                            | M0-02, M0-07                                                   |
| M0-06-maestro-spike                 | Install Maestro, write one flow for the home page that passes locally, add it to CI if possible or record a fallback decision in docs/PROGRESS.md                                                                                     | M0-04                                                          |
| M0-08-ci-and-deploy                 | GitHub Actions: npm ci, lint, format check, typecheck, tests, build on every push (HUSKY=0); automatic deploy of main to the host we choose together (ask me; see docs/reference/open-items.md)                                       | everything above                                               |

Prompt B for web uses `ui-logic-split`; for example "Use skills tdd-cycle and ui-logic-split".

## After M0: starting M1 (web)

When the API repo has finished its M1 slice and committed `openapi.json`:

```
Read AGENTS.md, docs/PROGRESS.md and docs/milestones/M1-public-website-and-lead-capture.md.
Run npm run api:sync and npm run api:generate and report which public endpoints are now in the generated client.
Then propose the order of the M1 slices as a table (id, one sentence, needs). Do not write specs, tests or code.
```
