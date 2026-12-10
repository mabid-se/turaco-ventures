# M5-06 notes

Research trail and owner Q&A for `M5-06-admin-booking-requests.spec.md` (and the split to `M5-06b`).

## Findings while drafting (December 10th, 2026)

- The milestone puts staff booking requests and the lead account matches in one staff side; together they needed
  eleven criteria, over the ten the spec rules allow, so the account matches became `M5-06b-lead-account-matches`
  (recorded in the milestone and PROGRESS of both repos the same day).
- There is no `/admin/bookings/[id]` page: the mockup opens a request in a side sheet with `?id=`
  (`roles-and-routes.md` lists `/admin/bookings` only).
- The approved mockup's quotation picker says "Only this customer's quotations fit" and shows "No quotations for
  Hina Raza yet". `listQuotations` takes `page`, `pageSize`, `leadId`, `status`, `type` and `q`, but no customer
  filter, so the screen cannot be built as approved without an API change; hence Q1.
- Sales may link only quotations of their own leads; others answer 404 "Quotation not found" (API M5-05).

## Questions and answers (December 10th, 2026)

The owner answered all three M5 questions in one message: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.
Records QnAs in respective notes."

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | The quotation picker (Amna's sheet would also list Bilal's quotes) | A search all, show the 422 message; B add a customer filter to `listQuotations` in the API first; C only quotations of leads linked to her (needs the same filter) | B | B |

Q1 B adds API slice `M5-09-quotations-customer-filter` (recorded the same day in both repos). This web slice waits
for it before Prompt B.

## Approval

Approved by the owner on December 10th, 2026, in the same message.
