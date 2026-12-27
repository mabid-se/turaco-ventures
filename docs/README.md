# Start here (turaco-web)

To run the project, read the root `README.md` first. This page lists the rest of the docs.

**Owner:** what is left for you to do by hand, in both repos, is in one list in the API repo:
`turaco-ventures-api/docs/OWNER-CHECKLIST.md`.

## Reading order for a newcomer

1. `README.md`: setup, scripts, regenerating the API client, tests.
2. `AGENTS.md`: the code rules (structure, styling, tests). AI agents read it on their own; `.claude/skills/` holds
   their step-by-step guides. Add one line there when the same mistake happens twice.
3. `docs/reference/project-structure.md`: what lives in which folder.
4. `docs/STANDARDS.md`: the full engineering rules; `docs/specs/README.md` and `docs/specs/_TEMPLATE.spec.md`: how
   a task is specified before any code.
5. `docs/milestones/`: one file per milestone; `docs/milestones/README.md` says which repo goes first.
6. `docs/PROGRESS.md`: what is built and what is next. Update it at the end of every slice.
7. `docs/prompts/README.md`: the prompts the owner gives the agent.
8. `docs/design/DESIGN.md` and `docs/design/mockups/`: the design system and the approved screens.

`docs/SETUP-M0.md` is history: how the project was first created.

## Owner guides

| Guide | When |
| --- | --- |
| `docs/reference/deployment.md` | Vercel, variables, the first production deploy, rollback |
| `docs/reference/deployment.md` (Cloudflare Turnstile) | Creating the form widget and pairing its keys |
| `docs/specs/M7-03-error-tracking-and-analytics-sentry-setup.md` | Setting up Sentry and checking it on a preview |
| `docs/specs/M7-04-error-pages-maintenance-guide.md` | Switching maintenance mode on and off |
| `docs/specs/M7-06-device-testing-checklist.md` | Checking the site on phones and desktop browsers before launch |
| `.maestro/README.md` | Installing Maestro and running the end-to-end flows |
| `docs/reference/full-test-flow.md` | Testing every role and module by hand |
| Google Contacts setup (M9-03, for later) | `docs/reference/google-contacts-setup.md` |
| Company stamp (M9-11) | `docs/design/stamp/README.md` |
