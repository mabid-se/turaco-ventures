# M5-06b Lead account matches

Status: implemented
Repo: web
Related spec: API `M5-06-link-earlier-leads-to-account` (built). Web `M4-02` (lead detail), `M5-02` (My quotes), `M5-10` round 2 (mockups). Split from `M5-06` on December 10th, 2026 to keep each slice under ten criteria.
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

On a lead's page, staff see customer accounts with the same phone or email and link the lead to the right one, so the customer finds its quotations under My quotes.

## Non-goals

- No automatic linking and no unlink or move to another account (API M5-06).
- No customer-side "claim my quotes" button.
- A website request sent while signed in is linked by the API on its own (web side in M5-02 AC-8).

## Acceptance criteria

AC-1 Account row
Given a lead page, then the Contact card has a "Customer account" row: the linked name and email, or "Not linked yet".

AC-2 Matches card
Given a lead with no account and matching customers, when the page loads, then "Matching customer accounts" shows under Contact with "Same phone or email as this lead. Linking moves the lead and its quotations to that account, so the customer sees them under My quotes."
Each match: avatar initials, name, email, phone and "Joined November 3rd, 2026", "Matches on" Phone and/or Email badges, and "Link to this account". Best match first (API order).

AC-3 No match
Given no matching account, then the card says "No customer account has this phone or email yet. If Hamza signs up with them later, the account shows here."

AC-4 Confirm the link
Given a match, when staff press "Link to this account", then a confirm asks "Link this lead to Hamza Iqbal?" with the email and phone, and "TV 2611.58 and its quotations move to this account. Hamza then sees the sent quotations under My quotes. Check it is the right person: there is no unlink."
Buttons: Cancel and "Link account".

AC-5 Linked
Given the confirm, when "Link account" is pressed, then one `linkLeadToUser` runs ("Linking", button off).
On success the toast "Linked to Hamza Iqbal's account" / "The lead and its quotations now show under My quotes." shows, the card goes, the account row fills, and the notes gain "Linked to customer account Hamza Iqbal".

AC-6 Refused
Given a 409, then the dialog shows "This lead is already linked to another account" and the lead reloads; a 422 shows "This account does not match the lead's phone or email" and the matches reload.

AC-7 Who sees the card
Given operations or accounts (no lead access) or a lead that already has an account, then no matches card shows and no matches call is made.

## UI states

| Part | Shows |
| --- | --- |
| Loading | one skeleton row in the card |
| Matches failed | "We could not load matching accounts." with "Try again" |
| Link failed (500, network) | "We could not reach the server. Please try again in a minute." in the dialog |
| Motion | DESIGN.md: the confirm scales and fades in; the card fades out after a link; none with reduced motion |

## Affected modules

- `src/app/admin/leads/[id]/_components`: new matches card and link confirm; `LeadFacts` (account row); `LeadDetail` places the card.
- `src/hooks`: account matches, link; refetch of the lead and its notes; MSW handlers.
- Mockup (approved December 10th, 2026): `m2-10-lead-detail.html` (Account switch: Matches, No match, Linked).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listLeadAccountMatches` | `id` (lead) | `data[]`: `id`, `name`, `email`, `phone`, `image`, `matchedOn`, `createdAt` |
| `linkLeadToUser` | `id`, `{ userId }` | 200 lead detail with `account`; 404, 409, 422 |
| `getLead` (existing) | `id` | `account` for AC-1 |

## Data and transaction behavior

- Matches load only while the lead has no account (AC-7).
- A link refetches the lead, its notes and its quotations; the matches query is dropped.
- One link per press; the dialog buttons are off while it runs.

## Authorization behavior

| Role | Matches and link |
| --- | --- |
| Super admin, admin | every lead |
| Sales | leads assigned to them (others already 404 on the lead page) |
| Operations, accounts, customer | no lead page (M4-02) |

Hiding the card is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| 409, 422 | AC-6 |
| 404 `Customer not found` (deactivated meanwhile) | dialog error with that message; matches reload |
| Matches or link fail | UI states |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. No names, phones or emails in logs or the console; no console errors.

## Implementation notes

- The card sits under Contact only while the lead has no account and the person is a super admin, admin or sales; otherwise no matches call is made.
- The link answer (the lead with its account and the "Linked to customer account" history note) replaces the shown lead; the lead's quotations and the lead lists are asked again and the matches are dropped.
- The pending label is "Linking…", with the ellipsis like the other confirms. The confirm shows the account's email and phone under the description.
- Built in one batch with M5-04 to M5-09: one full test run and one commit (owner, December 10th, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `leads/[id]/_components/LeadFacts.test.tsx` | linked account or "Not linked yet" |
| AC-2, AC-3, AC-7 | Component (MSW) | `leads/[id]/_components/AccountMatches.test.tsx` | matches, badges, order; no match; hidden when linked; loading, failed |
| AC-4 to AC-6 | Component (MSW) | `AccountMatches.test.tsx` | confirm text; one request; toast, row filled, notes refetched; 409, 422, 404 |

Red (December 10th, 2026): `LeadFacts.test.tsx` failed 2 (no account row, no "Not linked yet"), `AccountMatches.test.tsx` failed 9 (no matches card) and `LeadDetail.test.tsx` failed 1 (the unlinked lead now shows "Not linked yet").

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
