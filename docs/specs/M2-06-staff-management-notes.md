# M2-06 Staff management: notes

## Checked on November 29th, 2026

- API M2-03 (staff and invites), M2-10 (admin role; open leads unassigned when a person is deactivated or moved to a role without lead access, one history note per lead) and M2-14 (repeated `role` and `status` with `roleMode` and `statusMode`, `image` on staff rows) are built and in the API's committed `openapi.json`.
- The web's generated client still has the old `listStaff` query (one `role`, `isActive`). The build starts with `npm run generate:type`.
- The mockup `m2-11-staff.html` header note still names `isActive`; it is reference only and not edited in this slice.
- The API's `q` on `GET /admin/staff` matches the name or the email, not the phone. The mockup's search box says "Name, email or phone" (Q1).
- The mockup's invite dialog lists Admin, Sales, Operations and Accounts; the change-role dialog adds Super admin. The API allows inviting a super admin (API M2-03 decision 6) (Q4).
- The mockup's "Share on WhatsApp" link sends only "Join Turaco Ventures", without the link (Q3).
- Reused from M2-05: the shared `FilterChip` (include or exclude multi-select) and `DataTable`. The `staff` admin area (super admin only) exists in `src/lib/auth` from M2-03.

## Questions and owner answers (November 29th, 2026)

### Q1 Search

The mockup's search box says "Name, email or phone", but the API searches name and email only, so typing "0300 111" would find nobody.

- A: the box says "Name or email" (no API change).
- B: ask the API for phone search first.
- Recommended: A.

Owner: "1 a but record it that we must have the phone number in search."

Result: the box says "Name or email" in M2-06. Phone search is a must, logged as API `M2-15-staff-search-by-phone` (`q` also matches the phone, however it is typed: `0300 1112233`, `+92 300 1112233`, `3001112233`) and web `M2-15-staff-search-by-phone` (the box then says "Name, email or phone"). Recorded in both repos' M2 milestone slice lists and `PROGRESS.md`.

### Q2 Header counts

The header reads "8 people on the team · 2 invites waiting". With "Role: Sales" picked, does it still say 8?

- A: always the whole team and the pending invites (two extra small requests: `listStaff` and `listStaffInvites` with `status=pending`, `pageSize` 1).
- B: the tab totals, which follow the filters.
- C: drop the line and keep the tab badges.
- Recommended: A.

Owner: A.

### Q3 WhatsApp text

The mockup sends only "Join Turaco Ventures", so the invited person would get no link.

- A: "Join Turaco Ventures as Sales. Set up your account here: <link> (works until December 3rd, 2026)".
- B: the link only.
- Recommended: A.

Owner: A. The role and the expiry date come from the invite the API just created.

### Q4 Invite as super admin

The API allows inviting a super admin, but the approved invite dialog lists four roles only.

- A: keep the mockup; make someone super admin later with "Change role".
- B: add "Super admin" to the invite choices.
- Recommended: A.

Owner: A.

## Approval

The owner approved the spec on November 29th, 2026 ("spec approved."), with the answers above.
