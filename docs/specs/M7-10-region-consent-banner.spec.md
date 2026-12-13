# M7-10 Region consent banner

Status: implemented
Approved: December 14th, 2026 (owner, in chat: "approved all"; Q1 B, Q2 A, Q3 B).
Implemented: December 14th, 2026 (uncommitted, for the owner's review); mockup approved the same day.
Repo: web
Related spec: web `M7-08-visitor-log` (the reporter this banner gates); no API spec (the API needs no change).
Drafted: December 13th, 2026. Background: `M7-08-visitor-log-notes.md` ("Consent banner"),
`docs/reference/privacy-policy-drafts.md` section 3.

## Goal

Visitors from the EU, the EEA, the UK and Switzerland are asked before their visit is counted, and a "no" is kept.
Everyone else sees no banner, and the visitor log (M7-08) works for them as today.

## Non-goals

- No change to the API, the visit report's content (M7-08 AC-8) or the 30-minute visit rule.
- Error reports (Sentry, M7-03) and refused-request records (M7-09) are not gated: they are security and fault records.
- No per-purpose settings screen, no cookie list, no outside consent tool, no new package.
- Telling a VPN user's real country: the country Vercel gives is used as it is.

## Acceptance criteria

AC-1 Who sees the banner
Given a visitor whose country is in the region list (UI states) and who has made no choice, when any public or
account page opens, then the banner shows. Given any other country, or no country (local development), no banner.

AC-2 No visit before a choice
Given a region visitor who has not chosen yet, when pages open, then no visit is reported and no visit cookie is
written (M7-08 AC-6 waits).

AC-3 Allow
Given the banner, when the visitor presses "Allow", then the banner closes, the choice is kept, and the current page
starts a visit as M7-08 AC-6 (one report).

AC-4 No thanks
Given the banner, from any country (Q1 B), when the visitor presses "No thanks", then the banner closes, the choice
is kept, and no visit is ever reported from this browser while the choice lasts.

AC-5 The choice is kept
Given a choice was made, when the visitor opens other pages, other tabs or comes back within 12 months (Q2 A), then the
banner does not show again and the choice is applied.

AC-6 Privacy choices link
Given any page with the site footer, for any visitor (Q1 B), then "Privacy choices" sits with the legal links. When
pressed, the banner opens with the current choice marked, and a new press replaces it.

AC-7 Changing to "No thanks" stops counting
Given a visitor who allowed, when they choose "No thanks", then the visit cookie is removed and no more reports go.

AC-8 Banner works for everyone
Given the banner, then it is a labelled region ("Privacy choice"), reachable by keyboard right after the skip link,
both buttons look equal, it never covers the page's main button on a 375 px phone, and it does not block the page.

AC-9 Privacy page
Given `/privacy`, then it has the banner text of `privacy-policy-drafts.md` section 3, naming the "Privacy choices"
link, plus "Wherever you are, you can say no from that link." (Q1 B), and "Last updated" is the release date.

## UI states

| Part | Shows |
| --- | --- |
| Banner text | "We count visits ourselves to see how people find us. May we count yours?" and a "Privacy" link to `/privacy` |
| Buttons | "Allow" and "No thanks", same size and style weight |
| Place | a card at the bottom of the screen, above the WhatsApp button; full width below 640 px |
| Region list | the 27 EU countries, Iceland, Liechtenstein, Norway, the UK (`GB`) and Switzerland (`CH`) |
| Motion | DESIGN.md "Overlay open" (slides up from the bottom); none with reduced motion |

## Affected modules

- `src/proxy.ts`: passes the visitor's country from Vercel to the browser without making pages per-request (M7-02).
- New banner in `src/app/_components/layout` (root layout), with its hook in `src/hooks`.
- `src/hooks/use-visit-report.ts` and `src/lib/visits.ts`: the consent check of AC-2, AC-4, AC-7.
- `SiteFooter.tsx` and `src/lib/constants.ts`: the "Privacy choices" link and the region list.
- `src/app/(public)/privacy/_components/PrivacySections.tsx` (AC-9).
- Mockup first (Q3 B): `docs/design/mockups/m7-10-consent-banner.html` (banner open, choice marked, footer link, at
  375 px and 1280 px), approved by the owner before the build; the visual check compares with it.

## API contract

Not applicable: no API call is added. The visit report stays `reportVisit` as in M7-08.

## Data and transaction behavior

- The choice lives only in this browser (a cookie, 12 months, Q2 A); the web and the API store nothing.
- Pages stay served from cache (M7-02 AC-4): the country reaches the browser per request without a per-request page.
- Pressing a button twice changes nothing more; no request is sent by the banner itself.

## Authorization behavior

Not applicable: the banner is the same for guests and signed-in people. `/admin` and `/status` show no banner, as they
report no visits (M7-08 Q2 B).

## Error behavior

| Case | Result |
| --- | --- |
| Country header missing or unknown | no banner, visits reported as M7-08 |
| Cookies blocked in the browser | the banner shows on each page; no visit is reported |
| Visit report fails after "Allow" | nothing shows (M7-08 AC-9) |

## Observability behavior

No new logging or events. The country and the choice never reach Sentry, the console or the API.

## Decisions (owner, December 14th, 2026)

- Q1 B: "Privacy choices" is in every footer, and anyone's "No thanks" is kept (AC-4, AC-6, AC-9).
- Q2 A: the choice is kept 12 months, then the banner asks again (AC-5).
- Q3 B: an HTML mockup is approved before the build (Affected modules).

## Assumptions

- Vercel sets `x-vercel-ip-country` on the Hobby plan (its docs list it on all plans); the owner confirms live with a
  VPN set to Germany after release.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/proxy.test.ts` | region marked; Pakistan and no country not; old mark cleared |
| AC-1 to AC-6, AC-8 | Component | `layout/ConsentBanner.test.tsx` | asks, closes and keeps; reopens marked; Escape; axe |
| AC-2, AC-3, AC-4, AC-7 | Unit | `src/hooks/use-consent.test.ts` | no cookie or report before a choice; Allow; No thanks |
| AC-5 | Unit | `src/lib/visits.test.ts` | choice read from any country, 12-month cookie |
| AC-6 | Component | `layout/SiteFooter.test.tsx` | Privacy choices beside the legal links |
| AC-8 | Component | `src/app/(public)/layout.test.tsx` | right after the skip link, before the header |
| AC-9 | Component | `src/app/(public)/privacy/page.test.tsx` | region text, link name, new date |
| AC-1, AC-8 | Manual | Vercel preview with a VPN | banner in Germany; none in Pakistan |

Red (December 14th, 2026): `visits.test.ts` 6 failed (no consent rules); `proxy.test.ts` 2 (no region mark);
`use-visit-report.test.ts` could not load `./use-consent`; the banner, footer and privacy tests failed on the missing
banner, button, text and date.

Green (December 14th, 2026): full run 396 test files, 2,846 tests passed; `npm run lint`, `npm run typecheck`,
`npm run format:check`, `npm run build` and `npm run check:bundles` clean. On the built site (`next start`) with the
country header set to `DE`: the page answer carries `turaco_region=1`, the card shows at 375 px as in the mockup, no visit
report goes before a choice, the footer makes room while it is open, Allow sends one report, and at 1280 px the reopened
card marks Allow and Escape gives focus back to "Privacy choices".

## Implementation notes

- `proxy.ts` marks region visitors with `turaco_region` on page answers and clears the mark elsewhere; the choice is
  `turaco_consent` (12 months). Both rules and the country list live in `src/lib/visits.ts`.
- `src/hooks/use-consent.ts` is the small store the banner, the footer button and the visit reporter share; the reporter
  reads the cookie itself, so the first page never acts on the server's "no banner" view.
- The footer's room on phones uses `peer/consent`: the card stays in the page while closed (`hidden`).
- Locally there is no country header, so nobody is asked; the live check with a VPN is the owner's (manual row).
