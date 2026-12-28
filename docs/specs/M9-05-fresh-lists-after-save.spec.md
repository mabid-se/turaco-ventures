# M9-05 Fresh lists after a save

Status: implemented
Approved: December 27th, 2026 (owner, in chat: "a - approved").
Repo: web
Related spec: none (no API change)
Drafted: December 27th, 2026, from `docs/milestones/M9-owner-requests.md` (M9-05). The causes were found by reading
the code and are not yet confirmed in a browser; the failing tests confirmed every row.

## Goal

After staff save something, every admin screen that shows that data is up to date the next time they look at it,
without reloading the page.

## Non-goals

- Changes made by another person: they still show when you come back to the page or reload it.
- Live updates (screens that change by themselves while you watch).
- The customer's account pages: no gap was found there.
- Any API change.

## Acceptance criteria

Each one: given staff opened the screen on the right earlier, when they save the change on the left and go to that
screen, then it shows the new data without a reload, even if only a few seconds have passed.

- AC-1 New quotation, or Save draft: the quotations list.
- AC-2 A destination added, changed or archived: the destination pickers in the trip and hotel forms, and its name on
  trips and hotels.
- AC-3 A trip added, changed or archived: the trip pickers in quotations and trip runs, and the Trip filter in Leads.
- AC-4 A hotel or vehicle, or its rates: its vendor's page, the pickers in quotations, and "Link a hotel or vehicle".
- AC-5 Photos saved, from Edit photos or an Add page: the cover photo in the destination, trip, hotel or vehicle list.
- AC-6 A vendor added, renamed or archived: the vendor pickers in the hotel and vehicle forms, and the hotel and
  vehicle pages. A hotel or vehicle linked or unlinked on a vendor's page: that hotel's or vehicle's page and list.
- AC-7 A payment, an expense or a trip run added, changed or archived: Reports.
- AC-8 A staff member's role changed, or the person deactivated or reactivated: "Change staff" on a trip run.
- AC-9 Published content or a review is saved: the public page shows it on the next visit, not after 1 to 5 minutes.
- AC-10 Given a save, then nothing gets worse: text typed in another open form stays, an archived item's page does
  not flash "not found", and a failed save or a PDF download refreshes nothing new.

## Affected modules

- `src/trpc/query-client.ts` and the admin save hooks in `src/hooks`.
- One new web-local procedure in `src/server/api/routers`, called after content and review saves.
- `docs/reference/full-test-flow.md` (both repos): remove the "wait 5 minutes" step.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| Existing admin saves and lists | Unchanged | Unchanged |
| New: web-local "refresh the public website" (tRPC) | None | Done, or refused |

## Data and transaction behavior

- One shared rule instead of a list in every hook: after a successful admin save, all saved admin data counts as old.
- The screen that is open asks again at once. Other screens ask again only when opened.
- The answer of a save still fills the item's own page at once, as today.
- An archived item's data is dropped, not asked again (AC-10).
- Pickers and filters that keep their data for 5 minutes follow the same rule (AC-3, AC-8).
- The public pages are marked old and rebuilt on their next visit. The 1 to 5 minute timers stay as a backup.

## Authorization behavior

- No change to who sees or saves what; the API checks every request.
- The public refresh procedure asks the API who is signed in, and refuses anyone who cannot edit content or publish reviews.

## Error behavior

- A refresh that fails does not undo the save or change its success message. The screen shows its usual error state
  with "Try again".
- If the public refresh fails, staff see nothing; the timer updates the page as today.

## Observability behavior

- No new analytics events. A failed refresh is reported as other failed requests are, with no personal data.

## Assumptions

- Marking all admin data as old costs a few more requests than exact lists, but new screens cannot be forgotten.
- A visitor who already has a public page open sees the change on their next page load.

## Decisions

- Q1 A: the public website updates on the next visit after a save (owner, December 27th, 2026).

## Implementation notes

- A save can say four things about itself: it is a download, which item it archived, that visitors see the change, or
  which screen it waits for. All other saves need nothing.
- A quotation that fails to load again after a save stays on screen instead of the error state, so typed text is kept.
- Content saves also refresh the trip dates in the lead form, which come from the public routes.
- Tests now use the app's own query client; 11 older test files changed because the page asks again after a save.

## Test evidence

Plan. Every test opens the second screen's data first, saves, then checks the new data without waiting.

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | hook (MSW) | `src/hooks/refresh-after-save.test.tsx` | create and Save draft refresh the quotations list |
| AC-2 | hook (MSW) | same file | destination save refreshes both pickers and names |
| AC-3 | hook (MSW) | same file | trip save refreshes the pickers and the Leads filter |
| AC-4 | hook (MSW) | same file | hotel, vehicle and rate saves refresh vendor page and pickers |
| AC-5 | component (MSW) | same file | photo save refreshes the list cover, all four kinds |
| AC-6 | hook (MSW) | same file | vendor save; link and unlink |
| AC-7 | hook (MSW) | same file | payment, expense and trip run saves refresh Reports |
| AC-8 | hook (MSW) | same file | role change and deactivation refresh "Change staff" |
| AC-9 | unit | `src/server/api/routers/public-site.test.ts` | allowed roles refresh the pages; others are refused |
| AC-10 | hook (MSW) | `src/trpc/query-client.test.ts` | failed save, download, archive and open form |

Red (December 27th, 2026): 68 of 89 tests failed for the expected reason: every second screen still showed "before",
and the refresh procedure did not exist.

Green (December 28th, 2026): 402 test files and 3,028 tests pass; lint, typecheck and format check clean.

Production build check with a local stand-in API: a renamed hotel stayed old on `/hotels`, a visitor, a customer and
accounts were refused, and after operations refreshed, the next visit showed the new name. Bundle check passed.

Still open: a browser check of each row by hand (owner checklist).
