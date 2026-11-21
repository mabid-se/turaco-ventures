# M2-01c Signed-in redirects - question and answer notes

Date: November 22nd, 2026
Related spec: `docs/specs/M2-01c-signed-in-redirects.spec.md`

## Q&A decisions

1. **`/accept-invite` while signed in**
   - Question: the owner, signed in as super admin, opens an invite link meant for a new sales person on the same laptop. (A) redirect like the other pages, so the invite cannot be used until they sign out somewhere else; (B) a card "You are signed in as Ali (ali@example.com). Sign out to accept this invite." with "Sign out" and "Continue as Ali"; (C) show the form anyway (creating the account does not sign them in).
   - Owner response: "keep suggestions".
   - Final decision: (B). The person sees why, and one press fixes it. Spec AC-5, AC-6.
2. **`/reset-password` while signed in**
   - Question: a customer signed in on their phone opens the reset link from their email. (A) the page stays open, as today; (B) redirect like the other pages.
   - Owner response: "keep suggestions".
   - Final decision: (A). The link comes from the person's own email, and the API revokes all sessions on a reset (`revokeSessionsOnPasswordReset`). Spec Non-goals.
3. **API down or slow while a session cookie is present**
   - Question: Render is waking up when a customer opens `/login`. (A) show the page as today; (B) show the error page.
   - Owner response: "keep suggestions".
   - Final decision: (A). The sign-in page should never be the thing that breaks; the form's own "We could not reach the server" message covers a sign-in try. Spec AC-4.

## Facts found while drafting

- The API does not sign a person in after email verification (no `autoSignInAfterVerification` in `turaco-ventures-api/src/auth/auth.ts`), so `/verify-email` normally opens signed out; the redirect only affects someone already signed in.
- `use-sign-in` moves on with `router.push`, so Back after sign-in returns to the form today (AC-7).
- `getCurrentUser()` throws on any `/me` failure other than 401, which would show the error page; AC-4 needs the auth pages to treat that as "show the page".
