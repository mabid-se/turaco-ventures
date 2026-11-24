# M2-04 Admin dashboard v1

Status: implemented
Repo: web
Related spec: M2-03 (admin shell, greeting placeholder), M2-08 round 2 (mockup `m2-07`, Q8). API: M2-07 (dashboard counts), M2-04 (leads list), M2-10 (counts and leads scoped per person), all built.
Drafted: November 25th, 2026. Q1 to Q4 answered by the owner the same day (Decisions).
Approved: November 25th, 2026 (owner, in chat)
Implemented: November 25th, 2026 (owner browser check, CI green on branch `M2-04-AdminDashboard`).
Notes: `docs/specs/M2-04-admin-dashboard-v1-notes.md` (the questions and the owner's answers)

## Goal

`/admin` replaces the M2-03 placeholder with the approved `m2-07` dashboard: the "New leads" count and the five newest leads. Sales see only their own leads; operations and accounts get a short "Nothing to show here yet" card.

## Non-goals

- The "Open quotations" and "Upcoming trip runs" cards: hidden until M4 and M6 make them real (M2-08 Q8). The API answers `0` for both; the web ignores them.
- The leads inbox and lead detail (M2-05) and the profile page (M2-07).
- Any API change. The API decides which leads each person may see.

## Acceptance criteria

AC-1 Heading
Given any staff member on `/admin`
When the page renders
Then it shows today's Pakistan date ("Tuesday, November 17th, 2026"), the M2-03 greeting and the role's line from UI states.

AC-2 New leads count
Given a super admin, admin or sales person
When the counts arrive
Then a card shows the role's title (UI states), `newLeads` as a large number and "Not contacted yet"; at `0` the line reads "Nothing waiting for a reply".

AC-3 Newest leads
Given the same roles
When the list arrives
Then up to five leads show, newest first, each with initials, name, the request line (Q3), the status badge (Q4) and the received date and time ("November 17th, 2026, 9:42 AM").

AC-4 Assignee on a row
Given a super admin or admin
When a lead row renders
Then it shows the assignee's name, or an "Unassigned" badge; sales rows show no assignee.

AC-5 No leads yet
Given the list comes back empty
When the page renders
Then the list card shows "No leads yet" and "Requests from the website show up here as soon as they come in."

AC-6 Loading
Given the counts or the list are still loading
When the page renders
Then skeletons in the shape of the count card and five rows show, the list marked busy for screen readers.

AC-7 Error and retry
Given either request fails (network, 5xx, 403)
When the page renders
Then one alert "We could not load the dashboard", "Check your connection and try again." with "Try again" replaces both cards; "Try again" asks both again.

AC-8 No lead access
Given an operations or accounts member
When the page renders
Then it shows the card from UI states with "Profile" and "View website", and asks the API for neither counts nor leads.

AC-9 Links
Given M2-05 is not built yet
When the dashboard renders
Then the count card and the rows are not links and there is no "View all leads" (Q1 B); M2-05 adds them.

## UI states

| Role | Line under the greeting | Count card title | List title |
| --- | --- | --- | --- |
| Super admin, admin | "Here is what came in from the website." | "New leads" | "Newest leads" |
| Sales | "Here are the leads assigned to you." | "Your new leads" | "Your newest leads" |
| Operations, accounts | "Quotations and trip runs show here once they are part of the system." | none | none |

No-access card: "Nothing to show here yet", "Open quotations and upcoming trip runs show here once those parts of the system are ready. Your profile and the website are one click away."

## Affected modules

- Route `src/app/admin` (page and its `_components`: count card, newest leads list, no-access card).
- `src/hooks` (one dashboard hook for the two queries).
- `src/lib/format` (a date and time output in Pakistan time), `src/lib/constants.ts` (role lines and the status labels and tones, Q4).
- Mockup `docs/design/mockups/m2-07-admin-dashboard.html`, layout A (reference only).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getAdminDashboard` `GET /api/v1/admin/dashboard` | none | 200 `AdminDashboardResponseDto.newLeads`; 401; other = error |
| `listLeads` `GET /api/v1/admin/leads` | `page=1`, `pageSize=5`, no filters | 200 `LeadListResponseDto.data` (name, requestType, trip, destination, destinationText, status, assignedTo, createdAt); 401; other = error |

## Data and transaction behavior

- Both are browser queries through the `/api/v1` rewrite with the session cookie; query keys `['admin', 'dashboard']` and `['admin', 'leads', 'newest']`.
- Read only: no forms, no writes, nothing saved. The count comes from the API, never counted from the list.
- Refresh (Q2 A): both are asked again when the page opens with stale data, when the tab gets focus again and on "Try again"; no timer. M2-05 invalidates both keys when a lead changes.

## Authorization behavior

- All five staff roles open `/admin` (M2-03 guard). Customers and signed-out visitors never reach the page.
- Which leads and which count a person sees is the API's scope (M2-10); the web only picks the labels by role.
- Operations and accounts get no lead cards (AC-8). Hiding cards is not security: the API scopes the data.

## Error behavior

| Case | What the person sees |
| --- | --- |
| Loading | Skeletons (AC-6) |
| Empty list | "No leads yet" (AC-5); the count still shows |
| Network, 5xx, 403 | The alert with "Try again" (AC-7) |
| 401 (session ended while open) | Sent to `/login?next=%2Fadmin` |

## Observability behavior

No new logging. No lead names, phones or emails in logs or the console; no console errors.

## Assumptions

- The API DTO text for `newLeads` still says "every assignee"; the service already scopes it per person (API M2-10). A small API docs fix, not blocking.
- The request line uses only list fields (no rooms or vehicle), so "Hotel · Hunza, 2 rooms" in the mockup becomes "Hotel · Hunza".

## Decisions (owner, November 25th, 2026)

- Q1 B: no links to the leads pages until M2-05 (AC-9); no dead links on the live site.
- Q2 A: refresh on page open, tab focus and "Try again"; no timer.
- Q3 A: the request line is the type, then the trip title, else the destination name, else the typed destination; a contact form lead reads "Message".
- Q4 A: badge tones New info, In discussion warning, Quoted secondary, Confirmed success, Cancelled and Invalid destructive, the rest outline; round 3 may change them in one place.

## Open questions

None.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Page | date line by Pakistan time; greeting; line per role |
| AC-2 | Component | count and line; `0` line; sales title |
| AC-3 | Component, unit | five rows newest first; request line (Q3); badge (Q4); date and time format |
| AC-4 | Component | assignee name, "Unassigned"; none for sales |
| AC-5 | Component | empty list text; the count still shows |
| AC-6 | Component | skeletons; `aria-busy` on the list |
| AC-7 | Component (MSW) | 500 and network failure show the alert; "Try again" asks both again; 401 goes to `/login` |
| AC-8 | Page (MSW) | operations and accounts see the card; no dashboard or leads request |
| AC-9 | Component | no links and no "View all leads" (Q1 B) |

Red (November 25th, 2026): 5 files; 11 tests failed on missing behaviour (`formatDateTime` and `leadRequestLine` not functions; the page without the date line, role lines and no-access card), and the two component files on their missing modules.

Green: 170 files, 924 tests; lint, typecheck, format check and `npm run build` clean. CI flake fixed the same day: the AC-7 test counts the requests "Try again" adds, not the total (TanStack Query may refetch a failed query on its own).

Owner browser check (November 25th, 2026, super admin, dark mode): date line, greeting, line, "New leads" 1 with "Not contacted yet", and a row "Hotel · Fairy Meadows" with New, Unassigned and the Pakistan time, as `m2-07` layout A.

## Implementation notes

- The lead labels, tones, request line and dashboard texts live in `src/lib/leads.ts`, not `constants.ts`, which was already at the 200-line limit; M2-05 reuses them.
- `formatDateTime` joins `lib/format` ("November 17th, 2026, 9:42 AM", Pakistan time); `isStaff` now narrows the role type.
- The page picks the lead cards or the no-access card on the server, so operations and accounts send no dashboard request (AC-8).
