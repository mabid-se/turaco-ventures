# M4-04 notes

Research trail and owner Q&A for `M4-04-quotation-sharing.spec.md`.

## Findings while drafting (December 9th, 2026)

- The generated client already has `getQuotationPdf` (200 `application/pdf`, 400, 401, 403, 404),
  `createQuotationShareLink` (201 `{ shareUrl }`, no body) and `getQuotationWhatsappText` (`lang` en or ur). No API
  change is needed. The quotation detail carries `shareUrl` (null until a link exists) and `lead.name` and `lead.phone`.
- API M4-05: every role may download; sales only their leads' quotations (others 404); every status prints, a draft
  says "Draft" (Q4 A). The file is named by `Content-Disposition` like `QT-2026-0001.pdf`.
- API M4-06: create or rotate needs `quotations:update` (super admin, admin, sales); operations and accounts get 403.
  A new link is the only way to stop the old one (Q3 A); every status may get one (Q2 A); the link keeps working after
  the validity date and shows expired (Q4 A).
- Mockup `m4-03` round 4 (approved December 6th, 2026): "Share" beside the status actions on every saved quotation;
  menu items Download PDF, Share link (hidden for operations and accounts) and WhatsApp text; the link dialog's four
  states (has a link, no link yet, make a new one, failed); toasts Downloading, PDF failed, Link copied, New link ready,
  Text copied.
- Today the page `/admin/quotations/[id]` shows the builder for a draft and a "not a draft" card for the other
  statuses; operations and accounts see the 403 card. The read view comes in M4-11, which PROGRESS lists before M4-04:
  Q1.
- A PDF is fetched through the client (cookie sent, errors shown) and saved with an object URL; a plain link could
  not show the failure toast.
- Copy follows `InviteSent.tsx` (M2-06): a failed clipboard write is quiet and the link stays in the box.
- No 403 copy exists in the mockup for the link; "Your role cannot share links." is drafted here.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Where Share shows before the M4-11 read view | A draft page and the not-a-draft card; B draft page only; C build M4-11 first | A | Gone: owner, December 9th, 2026, "let's do the M4-11 and m4-04 in one go"; Share sits in the read view |
| Q2 | WhatsApp text in this spec | A separate M4-05 spec; B one spec for all three | A | |
