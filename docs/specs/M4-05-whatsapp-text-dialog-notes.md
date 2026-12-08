# M4-05 notes

Research trail and owner Q&A for `M4-05-whatsapp-text-dialog.spec.md`.

## Findings while drafting (December 9th, 2026)

- Owner, December 9th, 2026 (M4-04 Q2 A): "But i would like to add that slice in this go too". M4-05 keeps its own
  spec and is built in one go with M4-11 and M4-04.
- The generated client has `getQuotationWhatsappText` (`lang` en or ur, default en; 200 `{ lang, text }`; 400, 401,
  403, 404). The quotation detail carries `lead.name` and `lead.phone` for the subtitle and the WhatsApp link.
- API M4-07: fixed templates; every role that reads quotations gets the text (sales: their leads, others 404); the
  link row shows only when a share link exists (Q3 A); the text never holds costs, notes or staff names; dates read
  like `May 12th, 2026` in Urdu too (Q2 A).
- Mockup `m4-03` round 4: English and Urdu tabs, Urdu right to left, editable boxes of 16 rows, the hint under the
  box, Copy text and Open in WhatsApp (`wa.me` with the lead's phone), loading and failed states, the toast
  "WhatsApp text copied".
- `src/lib/leads.ts` already makes a `wa.me` link from a phone; the invite link in `src/lib/staff.ts` adds `?text=`.
- Copy follows `InviteSent.tsx` (M2-06): a failed clipboard write is quiet.
- The mockup lets any status be shared; nothing reminds staff to mark a draft as sent after sharing: Q1.

## Questions and answers (December 9th, 2026)

The exchange in order, in the owner's words:

1. M4-04 Q2 asked whether the WhatsApp text joins M4-04. Owner: "M4-04 Q2 a But i would like to add that slice in this
   go too." This spec was drafted (Prompt A) to be built with M4-11 and M4-04.
2. Owner: "Q1 b". The reminder covers the whole Share menu, so its text and test sit in M4-04 AC-1; this spec keeps a
   one-line decision.
3. Owner: "all specs approved." Approved December 9th, 2026.

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | A reminder when sharing a draft (Hamza Iqbal's QT-2026-0014 sent by WhatsApp, still Draft on the list) | A nothing; B a line in the Share menu on a draft; C copying marks it sent | B | B: "Still a draft: mark it as sent once the customer has it." |
