# M5-03 notes

Research trail and owner Q&A for `M5-03-my-itineraries.spec.md`.

## Findings while drafting (December 10th, 2026)

- API M5-02 has one route only, `listMyItineraries`; each row already holds every day with its stops, so the plan
  needs no second call.
- One quotation with two trip lines gives two itineraries (API M5-02 implementation notes), so `quotationId` alone
  cannot name a plan; the key needs the quotation id and the trip slug.
- The mockup `m5-03-my-itineraries.html` shows the plan as `?view=detail` and its header leaves the route to this
  spec. The milestone lists only `/account/itineraries`.
- The tab is "My trips" (M5-10 Q3 A); the route keeps the milestone name.

## Questions and answers (December 10th, 2026)

The owner answered all three M5 questions in one message: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.
Records QnAs in respective notes."

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Where the plan opens (Amna opens the plan of her Murree trip and refreshes) | A same page, `?trip=<quotation id>-<trip slug>`; B new page `/account/itineraries/[quotationId]/[slug]`; C in place, no URL (lost on refresh) | A | A |

## Approval

Approved by the owner on December 10th, 2026, in the same message.
