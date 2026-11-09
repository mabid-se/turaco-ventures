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
- `M7-05-maestro-critical-flows`: quote request, login per role, create quotation, add expense, record payment
- `M7-06-device-testing-and-content-review`
- `M7-07-docs-and-readme`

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
- Error reports carry the API's `x-request-id` (the API exposes the header through CORS in its M7)
- Documentation: README, deployment guide, how to regenerate the API client

**Acceptance criteria**
- All critical Maestro flows pass in CI
- Coverage floors from section 13.2 are met
- No console errors on main pages
- Lighthouse accessibility 90+ on public pages
