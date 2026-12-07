# M4-10 notes

Research trail and owner Q&A for `M4-10-admins-manage-content.spec.md`.

## Findings while drafting (December 8th, 2026)

- One role list decides who changes content: the `content-editing` area in `src/lib/auth/index.ts` (super admin and
  operations). It gates the `/new` pages (`requireUser`) and the `canEdit` prop on the list and detail pages
  (destinations, trips, hotels, transport). Adding `admin` there is the whole code change.
- Cost prices stay safe: hotel and vehicle detail pages pass `showCost` only for `super_admin`, apart from `canEdit`.
- Vendors use their own `vendor-editing` area, so they stay unchanged (API M4-12 Q2 C).
- Page tests list `admin` with sales and accounts as read only or sent to `/403`; they move to the editing cases.
- `docs/reference/roles-and-routes.md` still says admins are read-only on content.

## Owner's answers (December 8th, 2026)

"1 a - approved".

- Q1 A: no new Maestro flow. The content flows `ad04` to `ad07` sign in as the super admin and already prove the
  screens; the page tests cover admins. Rejected: B (a flow signed in as an admin, which needs an admin login in
  `.maestro/env`).
