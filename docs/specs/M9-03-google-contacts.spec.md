# M9-03 Add a lead to Google Contacts

Status: implemented
Approved: January 1st, 2027 (owner, in chat)
Repo: web
Related spec: API `M9-03-google-contacts` (on `main`); adds to web `M2-05` (lead page) and `M1-07` (privacy policy)
Drafted: January 1st, 2027, from `docs/milestones/M9-owner-requests.md` (M9-03, web part)

## Goal

On a lead's page, staff save the person in the company's Google Contacts with one press.
If the person is already there, the page shows their contact card instead.

## Non-goals

- Nothing is added automatically, and website visitors never see this (owner, December 27th, 2026).
- No button in the leads list or board, and no adding many leads at once.
- The app never deletes a Google contact.

## Acceptance criteria

- AC-1 Given a lead not in Google Contacts, when its page opens, then a "Google Contacts" card under Contact says "Not in
  Google Contacts yet" and has the button "Add to Google Contacts".
- AC-2 Given that button, when staff press it, then it is locked while it works. Then the contact's card shows, with the message
  "Added to Google Contacts", or "Already in Google Contacts" if the person was there.
- AC-3 Given a saved contact, then the card shows "In Google Contacts" and the name, phones and emails as they are in Google now.
- AC-4 Given the lead and the contact differ, then each difference shows both values, "This lead" and "Google".
  A value that Google does not have reads "None".
- AC-5 Given differences, then an "Update contact" button shows, with the text: "The name is replaced. A new phone or email is
  added beside the old ones." Without differences there is no such button.
- AC-6 Given staff press "Update contact", then it is locked while it works, the card shows the new details, and the message
  "Google contact updated" shows.
- AC-7 Given AC-2 (added) or AC-6, then the new line shows in the lead's notes without a reload.
- AC-8 Given a super admin, then the card has "Open in Google Contacts", which opens a new tab. Nobody else sees it.
- AC-9 Given Google Contacts is not set up, then no card shows at all. So this can go live before the owner's setup.
- AC-10 Given the privacy policy, then it has the lines below, and "Last updated" is the day the owner approved them.

## Privacy policy text

- "Who sees your details", a new line after the WhatsApp and Gmail line: "Google Contacts, in our company account, where our
  team may save your name, phone number and email so we know who is calling or writing, and to keep track of our leads for the
  follow-up;"
- "How long we keep your details", a new line: "your entry in our Google Contacts: until you ask us to delete it;"

## Affected modules

- `src/app/admin/leads/[id]`: the new card, placed between Contact and Matching customer accounts.
- `src/hooks`: one new hook.
- `src/app/(public)/privacy`: the text above.
- `docs/reference/full-test-flow.md` (both repos): add, update and open a contact.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getLeadGoogleContact` | lead id | card; `404`; `503` |
| `addLeadToGoogleContacts` | lead id | card and `added`; `404`; `503` |
| `updateLeadGoogleContact` | lead id | card; `404`; `409`; `503` |

The card is `status`, `contact`, `differences` and `openUrl`. The client already has all three.

## Data and transaction behavior

- The lead's page opens first; the card is asked for separately, so a slow Google never holds up the lead.
- Google is asked again when the page opens and when the lead's name, phone or email changes, not after every note.
- The answer of a press replaces the card, and the lead is asked again for its new note.

## Authorization behavior

As the lead's page: super admin, admin, and sales for their own leads. The API enforces it, and sends the link only to a super admin.

## Error behavior

| Case | What staff see |
| --- | --- |
| The card does not load (`503`) | the API's message in the card, and "Try again" |
| Add or update fails (`503`) | the API's message; the card and its button stay |
| `409` on update | the API's message, and the card goes back to AC-1 |

## Observability behavior

No new events. Names, phones, emails and the Google link are never logged.

## Assumptions

- While the card loads, a small placeholder shows. The card follows the design and motion of "Matching customer accounts".

## Decisions

Owner, January 1st, 2027:

- Q1 A: no mockup; the owner looks at the built card.
- Q2 A, with the owner's addition about keeping track of leads for the follow-up. Staff delete a contact in Google by hand.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-6, AC-8, AC-9 | component | `GoogleContact.test.tsx` (new) | one test for each, and each error |
| AC-7 | component | `LeadDetail.test.tsx` | the note shows; a typed note does not ask Google |
| AC-10 | component | the privacy page's test | both lines and the date |
| AC-1 to AC-5 | browser | 375 and 1280 px | looked at, with test data |
| AC-2, AC-6, AC-8 | owner | the live site, after the setup guide | one test lead with the real Google account |
