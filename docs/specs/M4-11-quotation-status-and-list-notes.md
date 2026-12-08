# M4-11 notes

Research trail and owner Q&A for `M4-11-quotation-status-and-list.spec.md`.

## Findings while drafting (December 9th, 2026)

- Owner, December 9th, 2026: "let's do the M4-11 and m4-04 in one go". Two specs, one build, as M4-01 and M4-02.
  M4-04 then puts Share in this slice's read view, so its Q1 (where Share shows before M4-11) is gone.
- The generated client has every operation: `listQuotations` (page, pageSize, leadId, q on number or lead name,
  status and type with include or exclude), `changeQuotationStatus` (`PATCH .../status`; the mockup header says
  `POST`, the client decides), `duplicateQuotation` (`POST .../duplicate`). No sort and no "made by" filter in the API.
- API M4-04: draft to sent (a draft past its validity date gets 409 "Change the validity date before sending"), sent
  to accepted or rejected; accepted, rejected and expired are final; expired is worked out on read; operations and
  accounts get 403; each change adds a lead note; a lost race answers 409 "This quotation was just changed; reload it".
- Mockup `m4-03` read view: shown for sent, accepted, rejected and expired, and for a draft when the role is
  operations or accounts, with a "Read only" badge. Status buttons hide for those two roles. "Mark as sent" shows on a
  draft, "Mark accepted" and "Mark rejected" on a sent one, "Duplicate" on every status. No confirm step is mocked
  (Q1).
- Mockup `m4-04`: newest first, table from 1024 px and cards below, Status and Type chips with Include and Exclude,
  the intro per role, empty, no-match and error states; "Open the leads" in the empty state.
- Mark as sent sends the saved draft, so the spec turns it off while the builder has unsaved changes ("Save the draft
  first."); the mockup does not show this case.
- The admin menu shows built pages only (M2-08 Q7): the "Quotations" item comes with the list page.

## Questions and answers (December 9th, 2026)

The exchange in order, in the owner's words:

1. Owner, while M4-04 was in draft: "let's build m4-11 first? what do you suggest? suggest the order for slices left
   in m4". Suggested order: M4-11, M4-04, M4-05, M4-06, M4-08 (this slice first because Share needs the read view).
2. Owner: "let's do the M4-11 and m4-04 in one go." This spec was drafted (Prompt A) to be built with M4-04.
3. Owner: "m4-11 Q1 a". The confirm text went into UI states.
4. Owner, the same message: M4-05 joins the same build ("i would like to add that slice in this go too").
5. Owner: "all specs approved." Approved December 9th, 2026.

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Confirm before a status change (QT-2026-0014 marked accepted by mistake cannot go back) | A all three; B none, as the mockup; C accepted and rejected only | A | A: "Mark QT-2026-0014 as sent?" "This cannot be undone." |
