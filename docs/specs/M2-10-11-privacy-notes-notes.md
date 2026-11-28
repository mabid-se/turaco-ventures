# M2-10 and M2-11 Privacy notes - question and answer notes

Date: November 28th, 2026
Related spec: `docs/specs/M2-10-11-privacy-notes.spec.md`

## Q&A decisions

1. **Scope**
   - Question: today the page says "On this website we only collect what you type into our forms", which accounts (M2-01) made untrue; the Google and Facebook line (T2) alone would contradict it. (A) only the two notes, T1 and T2; (B) the whole of `docs/reference/privacy-policy-drafts.md` section 1, T1 to T8 (account details, sign-in records, the sign-in cookie, how long accounts are kept, the search description); (C) A now, the rest as its own slice. Recommended B.
   - Owner response: "1 b".
   - Final decision: (B). T1 to T8 ship in this slice. Spec Page text, AC-1 to AC-6.
2. **"Last updated" date**
   - Question: one date (`LEGAL_UPDATED_ON` in `LegalPage.tsx`) serves both legal pages, so a privacy change would also move the terms date although the terms text did not change. (A) move the shared date; (B) give each page its own date. Recommended B.
   - Owner response: "2 b".
   - Final decision: (B). Privacy shows November 28th, 2026; terms keeps November 15th, 2026. Spec AC-7, AC-8.
3. **How long sign-in records are kept**
   - Question: for example the record of a customer signing in from a phone. (A) as long as the account exists; (B) a fixed time such as 90 days, which needs an API clean-up task; (C) say nothing about sign-in records. Recommended A.
   - Owner response: "3 a".
   - Final decision: (A). T7: "your account and its sign-in records: until you ask us to delete it;". Spec AC-5.

Spec approved by the owner on November 28th, 2026.

## Changes during the build

- T8 as approved had 161 characters, over the 160 limit of M1-07 AC-11 (`src/lib/seo.test.ts`). "protects the details" became "protects details" (157 characters); the meaning is unchanged. Changed in the spec before the tests.

## Facts found while drafting

- API `M2-11-gmail-api-auth-email` is merged (PR #39) and live since November 21st, 2026, so M2-10 was no longer blocked.
- The API's user table has an `image` field, where Better Auth keeps the profile picture link from Google or Facebook.
- `docs/reference/deployment.md` pointed only to the API's `auth-email-setup.md`, which now says auth email no longer uses Resend.
