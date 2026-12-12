# M7-07 Docs and README: notes

Findings from the doc review on December 12th, 2026, and what happened to each.

| #   | Finding                                                                                                                                              | Done                                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| D1  | `README.md` had three lines and no setup steps                                                                                                       | Rewritten (AC-1, AC-2, AC-4)               |
| D2  | `AGENTS.md`, `STANDARDS.md` and the milestones say `npm run generate:local` (M0-03 revision 2), but `package.json` still had `generate:type-local` | Script renamed (AC-3)                      |
| D3  | `project-structure.md` listed a `styles/` folder that does not exist and missed `server/`, `trpc/`, `types/`, `proxy.ts` and the instrumentation files | Tree redrawn (AC-8)                        |
| D4  | `project-structure.md` listed "Better Auth client settings" as variables; sign-in moved to the API in M2-00                                          | Points to `.env.example` (AC-8)            |
| D5  | `deployment.md` did not name `NEXT_PUBLIC_VERCEL_ENV` and had no single launch checklist                                                             | Checklist added (AC-6, AC-7)               |
| D6  | `SETUP-M0.md` shows the old database scripts and `e2e/maestro`                                                                                       | Banner, kept as history (Q3 A)             |
| D7  | `docs/prompts/README.md` M0 table still says `api:sync` and `api:generate`                                                                          | Left: a record of the M0 prompts (history) |
