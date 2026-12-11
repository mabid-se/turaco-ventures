# M6-07 PWA install

Status: draft
Repo: web
Related spec: web M6-08 (mockup `m6-03-add-expense.html`, install banner, Q5 A), web M6-03 (add-expense screen).
API: none.
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A to Q4 A, Q5 B, Q6 A, Q7 A ("keep the suggestions, but
stay aligned with docs").
Notes: `M6-07-pwa-install-notes.md`.

## Goal

Staff can install Turaco on their phone's home screen and open it full-screen, like an app. The add-expense screen
offers the install with the banner from the mockup.

## Non-goals

- Offline use: adding expenses without a connection, or showing saved pages offline.
- Push notifications, background sync, app store listings.
- Installing the public website or the customer account (`/account`).
- Any API change.

## Acceptance criteria

AC-1 Manifest
Given the app
When the browser reads its web manifest
Then it gives name "Turaco Ventures", short name "Turaco", start page `/admin/trip-runs` (Q3 A), display
"standalone", the sand theme and background colors, and icons of 192 and 512 px plus a 512 px maskable one (Q2 A).

AC-2 Staff pages only
Given a page under `/admin`
When it loads
Then its head links the manifest; public pages, `/login` and `/account` do not, so customers are never offered the app.

AC-3 Service worker
Given an `/admin` page in a production build
When it loads in a browser that supports service workers
Then one service worker is registered for `/admin/`. It keeps only static files (scripts, styles, fonts, icons).
Pages and every `/api` answer always come from the network.

AC-4 Banner shows
Given super admin, accounts or operations on the add-expense form, and the browser offers to install
When the form shows
Then the banner "Install Turaco on your phone", "Open your trip runs from your home screen in one tap." (Q3 A; the
second line hides on narrow phones, as the mockup) shows above the form with "Install" and "Not now".

AC-5 Install
Given the banner
When "Install" is tapped
Then the browser's own install dialog opens; whether the person installs or cancels, the banner goes away.

AC-6 Not now
Given the banner
When "Not now" is tapped
Then the banner goes away and stays away in this browser until its data is cleared (Q4 A); the browser's menu can
still install the app.

AC-7 When it stays hidden
Given the app was opened from the home screen, or the browser offers no install (for example desktop Firefox)
When the add-expense form shows
Then no banner shows. It never shows for admin and sales, in the edit and read views, or while the run loads.

AC-8 iPhone (Q5 B)
Given an iPhone, where websites have no install button, and the app is not opened from the home screen
When the add-expense form shows
Then the banner shows without "Install", with the line "Tap Share, then Add to Home Screen"; "Not now" as AC-6.

AC-9 Opens full-screen
Given the installed app
When it is opened from the home screen
Then `/admin/trip-runs` opens without the browser's address bar; a signed-out person goes to `/login` and back.

## Affected modules

- New: the web manifest, the app icons made from `public/brand/logo.png` (Q2 A), a hand-written service worker file
  (Q1 A, no package) and its registration in the admin layout.
- New `src/hooks/use-install-prompt.ts` (the browser's install offer, installed check, Not now memory).
- New `InstallBanner` in `src/app/admin/trip-runs/[id]/expenses/new/_components`; shown by the add form (web M6-03).
- `src/lib/constants.ts` (banner text, short name). Docs already aligned while drafting (Q6 A, Q7 A). Motion: the banner fades in, as the mockup and DESIGN.md "Motion".

## API contract

Not applicable: no endpoint is called; the service worker never stores API answers (AC-3).

## Data and transaction behavior

- "Not now" is one flag in this browser's local storage; no account or server data is kept (Q4 A).
- The install offer is used once; a second tap cannot open a second dialog.
- A new deploy replaces the service worker and clears its old static files.

## Authorization behavior

| Role | Banner (AC-4) |
| --- | --- |
| Super admin, accounts, operations | yes, on the add form only |
| Admin, sales | no (they see the add page's read-only text, web M6-03 AC-11) |
| Customer, signed out | no manifest, no banner (AC-2) |

Installing gives no access: every page still checks the session, and the API checks the role.

## Error behavior

| Case | Shows |
| --- | --- |
| Browser has no install offer or no service worker | no banner (AC-7); the site works as before |
| Service worker fails to register | nothing shown; the page works without it |
| Offline in the installed app | the browser's own offline page; forms keep their offline messages (web M6-03) |
| 401 in the installed app | `/login?next=`, as M2-03 |

## Observability behavior

No new logging; no console errors from the service worker or the banner.

## Assumptions

- The manifest needs real color values: sand `#faf6ee` from DESIGN.md (light theme) for theme and background.
- "App shell" (pwa-setup skill) means the static files only: staff pages carry personal data, so they are never kept.
- Installability is checked by hand: Chrome DevTools (Application, Manifest) and one Android phone. Lighthouse
  dropped its PWA check in version 12, so there is no score to record.
- `docs/reference/open-items.md` still lists "the PWA" for Maestro: the build tries one banner flow and records the
  result there; the install dialog itself is the browser's and is checked by hand (AC-9).
- The icons are shown to the owner for approval before the slice is done (Q2 A).

## Decisions (owner, December 11th, 2026)

- Q1 A: a small hand-written service worker, no new package.
- Q2 A: the agent makes the three icons from `logo.png` on a sand square; the owner approves them.
- Q3 A: the app opens at `/admin/trip-runs`; the banner's second line as AC-4.
- Q4 A: "Not now" is remembered in this browser until its data is cleared.
- Q5 B: on an iPhone the banner gives the Share steps instead of "Install" (AC-8).
- Q6 A: `tech-stack.md`, `requirements-full.md` and `SETUP-M0.md` now name the hand-written service worker.
- Q7 A: the pwa-setup skill and mockup `m6-03` (new second line, an iPhone state) now match Q3 A and Q5 B.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/app/manifest.test.ts` | names, start page, display, colors, three icons |
| AC-2 | Component | `src/app/admin/layout.test.tsx`, `src/app/layout.test.tsx` | manifest on admin only |
| AC-3 | Unit | service worker test | static files kept; pages and `/api` not; old cache cleared |
| AC-4 to AC-8 | Unit | `src/hooks/use-install-prompt.test.ts` | offer, installed, Not now memory, iPhone |
| AC-4 to AC-8 | Component | `InstallBanner.test.tsx`, `AddExpense.test.tsx` | text, Install, Not now, hidden cases, roles |
| AC-9 | Manual | Android phone, Chrome DevTools | installs, opens full-screen at the start page |
