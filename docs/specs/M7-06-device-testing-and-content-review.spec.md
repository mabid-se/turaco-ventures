# M7-06 Device testing and content review

Status: approved
Approved: December 12th, 2026 (owner, in chat: "approved"). Notes: `M7-06-device-testing-and-content-review-notes.md`.
Repo: web
Related spec: none (no API change); web `M1-07` (legal pages, contact details), `M6-07` (PWA, phone check AC-9)
Drafted: December 12th, 2026.

## Goal

Before launch, the main journeys work on real phones (Android Chrome, iPhone Safari) and desktop browsers, and every
contact detail, social link and legal text on the site is correct and comes from one place.

## Non-goals

- New features or new pages. A device bug too big for this slice becomes its own logged slice.
- Content stored in the database (trips, destinations, hotels, photos): the owner enters it in the admin (Q5).
- A paid device cloud or a new test package. The lawyer's own review (Q4).
- Motion and delight details (M8).

## Acceptance criteria

- AC-1 Given the device checklist (Owner guide), when the owner runs each journey on an Android phone in Chrome and an
  iPhone in Safari (Q1), then every row is "pass", or "fixed" in this slice, or a logged follow-up slice.
- AC-2 Given the same journeys on desktop browsers at 1280 px (Q2), then every row is pass, fixed or logged.
- AC-3 Given a production build, when the agent opens each main page (Journeys table) at 375 and 1280 px, then the
  console shows no errors and no page scrolls sideways.
- AC-4 Given a phone, when the visitor taps WhatsApp, the call number or the email, then WhatsApp, the dialler or the
  mail app opens with the value in "Content to confirm".
- AC-5 Given any source file except `src/lib/constants.ts` and tests, when the guard test scans it, then it finds no
  hard-coded phone number, email address, `wa.me`, Facebook or Instagram link.
- AC-6 Given the contact page, footer, contact strip, `/privacy`, `/terms` and the company structured data, then they
  show the values the owner confirms in "Content to confirm".
- AC-7 Given the Facebook and Instagram links, when opened, then they reach Turaco's live pages.
- AC-8 Given `/privacy` and `/terms`, when the owner reads them against what the site does today, then they agree;
  a changed text also changes its "Last updated" date.
- AC-9 Given the public pages, sign-in, account and error pages, when the agent reviews the text, then a findings
  list (spelling, wording, placeholder or test text, wrong names) goes to the owner, and approved changes ship here.
- AC-10 Given any fix in this slice, then it starts with a failing test that reproduces it (manual-only rows say why).

## Journeys (the checklist rows)

| Group | Journey |
|---|---|
| Public | Home, trips list and one trip, destinations and one destination, hotels, transport, about, contact, privacy, terms |
| Lead | Request a quote (form, Turnstile, success), quick quote from a trip |
| Account | Sign up, sign in, forgot password, `/account` trips and profile |
| Admin | Sign in as staff, dashboard, leads list (table scroll), one quotation, add an expense with a receipt photo |
| Phone only | WhatsApp, call and email links (AC-4), install the staff app (M6-07 AC-9), dark mode, rotate the phone |

## Content to confirm

| Item | Value on the site today | Shown on |
|---|---|---|
| WhatsApp | +92 305 3554532 (WhatsApp only) | floating button, home contact strip, contact, footer, trip page |
| Call or WhatsApp | +92 330 5978097 | home contact strip, contact, footer, quote page |
| Email | turacoventures@gmail.com (Q3) | privacy, terms, company structured data |
| Office | D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad | contact, footer, structured data |
| Facebook, Instagram | facebook.com/turacoventures.pk, instagram.com/turacoventures.pk | footer icons, home contact strip, contact |

## Affected modules

- New: owner guide `docs/specs/M7-06-device-testing-checklist.md` (journeys, devices, results); notes file.
- New: the single-source guard test `src/app/contact-single-source.test.ts` (AC-5).
- Changed: `src/lib/constants.ts` (social handles), `src/lib/seo.ts`, `ContactDetails`, `ContactStrip`.
- Later, only for the text findings the owner approves (AC-9): the public route `_components` named in the notes.
- Look changes update the mockup and `docs/design/DESIGN.md` in the same slice (as M7-01 Q4 A).

## API contract

Not applicable: no endpoint is added or changed.

## Data and transaction behavior

Not applicable: nothing is read or saved beyond what the journeys already do.

## Authorization behavior

Not applicable: no route or role changes. The admin journeys use the existing staff test accounts (M7-05).

## Error behavior

- Device bugs found: fixed here with a test (AC-10), or logged as a follow-up slice in PROGRESS and the milestone.
- The error pages (M7-04) are part of the text review (AC-9), not retested on devices.

## Observability behavior

- No console errors on the main pages (AC-3; the milestone's "No console errors" criterion).
- No new reports or events. Checklist results hold no personal data (test accounts only).

## Assumptions

- The pending phone checks of earlier slices (M6-07 AC-9, M1-06's two-minute phone run) are rows of this checklist.
- The owner tests on the Vercel preview, so phones reach the site without the local network.

## Decisions (owner, December 12th, 2026: "keep your suggestions")

- Q1 A: the owner's Android phone and a borrowed iPhone, by hand with the checklist. No device cloud.
- Q2 B: Chrome, Edge and Firefox on Windows. No desktop Safari (no Mac).
- Q3 A: turacoventures@gmail.com stays for launch; the domain email stays an open item.
- Q4 A: the slice closes when the owner has read and confirmed (AC-8); the lawyer review stays an open item before go-live.
- Q5 A: only text in the code is reviewed; database content is launch data entry.

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1, AC-2, AC-4, AC-7 | Manual | `M7-06-device-testing-checklist.md` | one row per journey and device |
| AC-3 | Manual | Playwright, production build | console clean, no sideways scroll at 375 and 1280 px |
| AC-5 | Unit | `src/app/contact-single-source.test.ts` | no phone, email, wa.me or social link outside constants |
| AC-6 | Component | existing `ContactDetails`, `SiteFooter`, `json-ld` tests | values read from constants |
| AC-8 | Component | existing privacy and terms page tests | "Last updated" date shows |
| AC-9 | Manual | notes file | findings list, owner's yes or no per item |
| AC-10 | Unit or component | next to each fixed file | reproduces the bug first |

Red (December 12th, 2026): `contact-single-source.test.ts`, 1 of 3 tests failed with the three real places:
`seo.ts` (call number), `ContactDetails.tsx` and `ContactStrip.tsx` (social handles).

Green: the guard and the contact, footer, SEO and structured-data tests, 9 files and 46 tests. Full run 380 files,
2,693 passed. Lint and typecheck clean. AC-3 on `next start` (Chromium): 16 public and sign-in pages at 375 and 1280 px, no console errors, no
sideways scroll; only `/trps` logs its own 404. AC-9: findings T1 to T8 in the notes, waiting for the owner.
Waiting for the owner: AC-1, AC-2, AC-4, AC-6 to AC-8 (the checklist).

## Implementation notes

- The guard skips comments, tests, `src/test` and the generated client; `name@example.com` hints are allowed.
- `constants.ts` was over 200 lines after the handles, so `REGION_LABELS` now builds on `REGION_NAMES` (same labels).
