# M7 - Hardening and launch polish

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M6 |
| Counterpart | `turaco-api` milestone M7 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/cross-cutting.md`, `docs/reference/open-items.md` |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M7-01-accessibility-pass`
- `M7-02-performance-pass`
- `M7-03-error-tracking-and-analytics`
- `M7-04-error-pages`: 403, 404, 500, maintenance
- `M7-05-maestro-critical-flows`: quote request, login per role, create quotation, add expense, record payment (nightly workflow against a throwaway database; waits for API `M7-10-e2e-test-seed`, logged December 12th, 2026)
- `M7-06-device-testing-and-content-review`
- `M7-07-docs-and-readme`
- `M7-08-visitor-log` (logged November 21st, 2026, owner; not built yet; API `M7-08-visitor-log` built December 13th, 2026; its real IPs need web `M7-11-client-ip-header`; details in `docs/reference/open-items.md` and `docs/specs/M7-08-visitor-log-notes.md`, privacy text in `docs/reference/privacy-policy-drafts.md`)
- `M7-09-refused-requests-and-ip-blocks` (logged November 21st, 2026, owner; web spec drafted December 13th, 2026; the API slice of the same name is implemented December 13th, 2026: 20 refusals in 10 minutes block an address for 1 hour, wrong-password limits on sign-in count, internal addresses are never blocked automatically)
- `M7-10-region-consent-banner` (logged November 21st, 2026, owner; spec drafted December 13th, 2026; web only, the API needs no change; the visitor log does not go live without it, see `docs/reference/privacy-policy-drafts.md` section 3)
- `M7-11-client-ip-header` (logged December 13th, 2026, M7-08 Q5 B; spec drafted the same day): the web's part of API `M2-12-client-ip-behind-proxies`; `proxy.ts` sends `x-turaco-client-ip` and `x-turaco-proxy-secret` on `/api/auth/*` and `/api/v1/*`, so visits, sign-ins and rate limits see the visitor's real address. Same release as M7-08
- `M7-12-smaller-public-bundles` (logged December 13th, 2026, owner raised the M7-02 limit to 1,250 KB; spec drafted the same day; web only, no API change): keep zod out of the browser on public pages (about 100 KB) and load Sentry after the page shows (about 100 KB), then lower the M7-02 limit to what the build reaches
- `M7-13-admin-menu-icons` (logged December 15th, 2026, owner: Destinations, Trips, Hotels and Transport share one menu icon; spec drafted the same day; web only, no API change): each admin menu and command palette item gets its mockup icon (map-pin, route, bed, bus).
- `M7-14-photos-on-add-pages` (logged December 15th, 2026, owner: no photos field when adding; owner chose photos on the Add page the same day; spec drafted the same day; web only, no API change): Photos section on Add destination, trip, hotel and transport; the item is created, then its photos saved.
- `M7-15-rich-text-editor` (logged December 15th, 2026, owner: Heading and Subheading cannot be picked in edit mode, and the editor needs more options; spec drafted the same day, open Q1 (mockup first); needs API `M7-11-rich-text-html` first; new packages Tiptap 3, removes `@mdxeditor/editor` and `react-markdown`, owner's OK needed): underline, strike, quote, divider, tables, photos in the text, alignment and brand colors, saved as clean HTML.
- Vendor photos (logged December 15th, 2026, owner; owner's choice December 17th, 2026: B, links only for now, no API change; photos can come after launch): show each linked hotel's and vehicle's cover photo on the vendor page (needs a small API change: the vendor's linked list returns only id and name), or links only (no API change).

---

**Features covered**
- Accessibility pass (keyboard navigation, labels, contrast, focus states)
- Performance pass (image sizes, caching, bundle size)
- Error tracking (Sentry free tier or similar) and basic analytics (privacy-friendly)
- 404 and 500 pages, maintenance message
- Complete the Maestro flows for the critical journeys (quote request, login for each role, create quotation, add expense, record payment); flows are written progressively from M1
- Cross-browser and real-device testing (Android Chrome, iOS Safari)
- Content review: legal pages, contact details, social links
- Audit log page for the super admin (`/admin/audit-log`), reading the API's audit log
- Visitor log (owner, November 21st, 2026): one report per visit session, by a guest or a logged-in user. One session covers every tab of the same browser (opening five trips in new tabs is still one visit); it ends when the browser is closed or after 30 minutes with no page opened (the usual analytics rule), so staying 20 minutes is still one session, and coming back later starts a new one. The browser keeps a random session id in a cookie that has no end date, so the browser drops it on close. The report carries the first page, referrer and ad campaign tags (`utm_source`, `utm_medium`, `utm_campaign`). The API stores the time, IP address and location (the API reads the IP and looks it up in the free DB-IP City Lite database on its own server; the website never sends an IP or a user id). Reporting a visit never slows or breaks the page. Purpose: ad traffic stats for the owner, and spotting one IP flooding the site. A page for `super_admin` and `admin` (`/admin/visitors`) lists visits with filters (dates, guest or registered, country, city, campaign, user), shows a registered visitor's name and email, marks the city as approximate, hides bot visits unless asked, and carries the "IP Geolocation by DB-IP" link to db-ip.com that the data's licence requires. The `/privacy` page gets the visitor-log text from `docs/reference/privacy-policy-drafts.md` in the same release. It goes live together with the consent banner below, never before it.
- Consent banner by region (owner, November 21st, 2026): ads do not target the UK or EU yet, and nobody knows when they will, so the banner is built now with the visitor log instead of being left for later. It shows only to visitors whose country (from Vercel's `x-vercel-ip-country` header, read by the website server) is in the EU, the EEA, the UK or Switzerland. Until such a visitor accepts, the browser reports no visit; if they decline, it never reports one, and the choice is kept in the browser. Everyone else sees no banner. The `/privacy` page explains the banner and how to change the choice.
- Refused requests and IP blocks (the API's `M7-09`): a page for `super_admin` and `admin` lists requests the API refused (time, IP, location, path, reason) and the blocked IPs, and lets them block an IP by hand (reason, optional end date) or unblock it. It warns that one mobile IP can be shared by many real customers.
- Error reports carry the API's `x-request-id` (the API exposes the header through CORS in its M7)
- Documentation: README, deployment guide, how to regenerate the API client

**Acceptance criteria**
- All critical Maestro flows pass in CI
- Coverage floors from section 13.2 are met
- No console errors on main pages
- Lighthouse accessibility 90+ on public pages
- A visitor from the EU, the EEA, the UK or Switzerland sees the consent banner, and no visit is reported for them before they accept; a visitor from Pakistan sees no banner
