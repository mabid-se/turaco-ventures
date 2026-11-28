# M2-10 and M2-11 Privacy notes: account emails and social sign-in

Status: implemented
Repo: web
Related spec: API M2-11-gmail-api-auth-email (implemented, live November 21st, 2026), web M2-02-social-login (Q2 B)
Approved: November 28th, 2026

## Goal

The privacy page tells visitors the truth about accounts: account emails go through Gmail (M2-10, decision 31) and Google or Facebook sign-in gives us their name, email address and profile picture (M2-11). Both slices ship together because they change the same page and its "Last updated" date. The rest of drafts section 1 ships too (Q1 B), so the page no longer says we only collect form input.

## Non-goals

- The visitor log, refused-request and consent banner text (drafts sections 2 and 3): M7-08 to M7-10.
- Any change to the terms page text.
- New page sections, layout or design changes. Headings and their order stay as they are.
- The legal review by a lawyer (`docs/reference/open-items.md`).

## Page text

The visitor reads exactly this. Source: `docs/reference/privacy-policy-drafts.md` section 1.

| Ref | Section | Change | Text |
| --- | --- | --- | --- |
| T1 | Who sees your details | replace the Gmail line | "WhatsApp (Meta) and Gmail (Google), when you message or email us, and for the emails we send about your account, such as confirming your email or resetting your password." |
| T2 | What we collect | add a bullet | "if you sign in with Google or Facebook, we receive your name, email address and profile picture from them." |
| T3 | What we collect | replace the opening line | "On this website we collect what you type into our forms and, if you create an account, what your account needs:" |
| T4 | What we collect | add a bullet | "your account, if you create one: your name, email address, password and, if you add it, your phone number. We keep your password only in a scrambled form that cannot be turned back into the password;" |
| T5 | What we collect | add a bullet | "when you sign in: the time, your internet address (IP address) and your type of browser and device, to keep your account safe;" |
| T6 | Cookies and spam protection | add a paragraph | "When you sign in, we keep a sign-in cookie in your browser so you stay signed in. Your account needs it to work, and it is removed when you sign out." |
| T7 | How long we keep your details | add a bullet | "your account and its sign-in records: until you ask us to delete it;" |
| T8 | Page description (search results) | replace | "How Turaco Ventures collects, uses and protects details you send with a quote request, a message or your account, and how to ask us to change or delete them." (157 characters; the limit is 160, M1-07 AC-11) |

## Acceptance criteria

- AC-1 Given `/privacy`, when a visitor reads "Who sees your details", then the Gmail line is T1 and the old "when you message or email us." line is gone.
- AC-2 Given `/privacy`, when a visitor reads "What we collect", then it contains T2.
- AC-3 Given "What we collect", then it opens with T3 and lists T4 and T5; the line "we only collect what you type into our forms" is gone.
- AC-4 Given "Cookies and spam protection", then it contains T6, and the "no analytics or advertising trackers" line stays.
- AC-5 Given "How long we keep your details", then it contains T7 before "sooner if you ask us".
- AC-6 Given the privacy page metadata, then the description is T8; title, canonical and robots stay as they are.
- AC-7 Given `/privacy`, then "Last updated" shows "November 28th, 2026", the day the owner approved this text.
- AC-8 Given `/terms`, then "Last updated" still shows "November 15th, 2026".
- AC-9 Given both legal pages, then the section headings and their order are unchanged and the existing tests pass.
- AC-10 Given `docs/reference/deployment.md`, then the auth email line links the API guide `docs/reference/gmail-api-email-setup.md` (docs, checked in review).

## Affected modules

- `src/app/(public)/privacy/_components/PrivacySections.tsx` and `privacy/page.tsx` (date); `src/lib/seo.ts` (description).
- `src/app/(public)/_components/LegalPage.tsx` (each legal page passes its own "Last updated" date, Q2 B).
- `src/app/(public)/terms/page.tsx` (passes its own date).
- Docs: `docs/reference/deployment.md`, `docs/reference/privacy-policy-drafts.md` (section 1 marked shipped), `docs/PROGRESS.md`, the M2 milestone file.

## API contract

Not applicable: static page text; no endpoint is called.

## Data and transaction behavior

Not applicable: the page is a server component with fixed text; no data, forms or cache.

## Authorization behavior

Not applicable: `/privacy` and `/terms` are public and stay indexed.

## Error behavior

Not applicable: static text with no loading, empty or error state.

## Observability behavior

Not applicable: no events, no logs; the page shows no personal data.

## Assumptions

- The sign-in IP address is empty in production until the web part of API `M2-12-client-ip-behind-proxies`; T5 is true once that ships and is not misleading before it.
- The API keeps the profile picture link it receives from Google or Facebook (the user's `image` field).
- File name `M2-10-11-privacy-notes` covers both slice ids, as the branch name does.

## Decisions

- Q1 B: the whole of drafts section 1 ships, T1 to T8.
- Q2 B: each legal page has its own "Last updated" date; terms keeps November 15th, 2026.
- Q3 A: account and sign-in records are kept as long as the account exists (T7).

## Test evidence

Plan (component tests, Vitest and React Testing Library):

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | component | `privacy/page.test.tsx` | names Gmail for account emails |
| AC-2 | component | `privacy/page.test.tsx` | says what Google and Facebook sign-in gives us |
| AC-3 | component | `privacy/page.test.tsx` | lists the account and sign-in details |
| AC-4 | component | `privacy/page.test.tsx` | explains the sign-in cookie |
| AC-5 | component | `privacy/page.test.tsx` | says how long the account is kept |
| AC-6 | unit | `privacy/page.test.tsx`, `lib/seo.test.ts` | exports the privacy metadata (updated); description length |
| AC-7 | component | `privacy/page.test.tsx` | shows the new last updated date |
| AC-8 | component | `terms/page.test.tsx`, `_components/LegalPage.test.tsx` | keeps the terms last updated date; shows the date it is given |
| AC-9 | component | `privacy/page.test.tsx`, `terms/page.test.tsx` | renders every section heading (unchanged) |
| AC-10 | review | `docs/reference/deployment.md` | n/a (docs) |

Red (November 28th, 2026, `npm test` on the privacy, terms and LegalPage tests): 8 failed, 9 passed. Each failed on the missing behavior: the old description, no T1 to T7 text, no date prop ("Last updated: May 12th, 2026" not found). The terms date test passed at once, as a guard.

Green: the same files plus `lib/seo.test.ts`, 26 of 26. Full run: 169 files, 937 tests passed; lint, typecheck and format check clean.

## Implementation notes

- T8 was shortened to 157 characters before the tests (notes file, "Changes during the build").
- `LEGAL_UPDATED_ON` is gone; `PRIVACY_UPDATED_ON` and `TERMS_UPDATED_ON` sit next to each page's text, and `LegalPage` takes `updatedOn`.
