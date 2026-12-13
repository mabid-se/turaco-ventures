# M7-08 to M7-10 notes: visitor log, IP blocks page and region consent banner

Background for the future web specs `M7-08-visitor-log`, `M7-09-refused-requests-and-ip-blocks` and
`M7-10-region-consent-banner` (no spec yet; planned November 21st, 2026). What they do is in
`docs/milestones/M7-hardening-and-launch-polish.md`; privacy text in `docs/reference/privacy-policy-drafts.md`. The
owner's full questions and answers, the location-source research and the memory measurements are in the API repo's
`docs/specs/m7-08-visitor-log.notes.md`; this file keeps only what the website needs.

## Owner decisions that shape the website (November 21st, 2026)

- Every visit is logged, guest or signed in; signed-in visits link to the user. Purpose: ad traffic stats and spotting
  floods. Visits are kept permanently. `admin` and `super_admin` see them.
- The API reads the IP, finds the location in the free DB-IP City Lite file and reads the user from the session cookie.
  The website never sends an IP, a location or a user id.
- Location data credit: `/admin/visitors` shows `<a href="https://db-ip.com">IP Geolocation by DB-IP</a>` (CC BY 4.0)
  and labels cities "approximate" (sample Pakistani mobile addresses all came back as Islamabad).
- Bots are stored and marked by the API; the admin page hides them unless asked.

## Session rule

The owner first asked for one session per tab (a new one when the tab or browser is reopened), then asked for the usual
practice. Chosen: one session shared by all tabs of a browser, ending when the browser closes or after 30 minutes with no
page opened (the usual analytics rule). Why: visitors often open several trips in new tabs, and per-tab sessions would
count one person several times and inflate ad stats. Shape: a cookie with no end date (the browser drops it on close)
holds a random session id and the last-activity time; a page view after 30 minutes idle starts a new session. One
report per session carries the first page, referrer and `utm_*` tags. Reporting never blocks or breaks the page.

## Consent banner

Ads do not target the UK or EU yet, and the owner cannot say when they will, so the banner is its own slice built with
the visitor log ("otherwise it will be missed"). It shows only when Vercel's `x-vercel-ip-country` header names an EU or
EEA country, the UK or Switzerland. Until the visitor accepts, no visit is reported; a "no" is remembered and can be
changed from a "Privacy choices" link. VPN users may show another country; that is the usual trade-off. It is an M7
acceptance criterion. To confirm in the spec: the header on the Hobby plan (Vercel's docs list it on all plans).

## Privacy review of the live page (November 21st, 2026)

The live `/privacy` page has gaps since accounts launched (M2-01): account details, the IP and browser stored with each
sign-in, the sign-in cookie and account emails through Gmail. Proposed text is in `docs/reference/privacy-policy-drafts.md`
section 1. Still open for the owner: fix it now with a small spec, and how long sign-in records are kept.

## Spec answers (owner, December 13th, 2026)

- Q1: the API `M7-08-visitor-log` is built (December 13th, 2026); the web spec uses its `openapi.json` names.
- Q2 B: every page reports except `/admin` and `/status`, so staff working all day are not counted as visits.
- Q3: no on/off setting. The owner finishes M7 (including M7-10) the same day, so both ship in one release.
- Q4: the owner asked what the mockup was for. Answer: the `/admin/visitors` screen is new, and earlier admin screens
  had an approved HTML mockup first. Default A taken: no mockup, it reuses the M5-08 list frame.
