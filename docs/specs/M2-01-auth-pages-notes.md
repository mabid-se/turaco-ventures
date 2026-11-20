# M2-01 Auth pages - question and answer notes

Date: November 18th, 2026
Related spec: `docs/specs/M2-01-auth-pages.spec.md`

## Q&A decisions

1. **The verified email on `/verify-email` and the login prefill**
   - Question: M2-08 Q5 says `/login` opens with the verified email filled in, but Better Auth's redirect after a good link does not say which email it was. (A) put the email in the link (`/verify-email?email=...`), so it sits in browser history and the host's request logs; (B) the register page remembers the email in this browser's `sessionStorage`, and on another device the page says "Sign in with your email and password" and the login form is empty; (C) never show the email.
   - Owner response: "keep suggestion".
   - Final decision: (B). The email never goes into a URL. One `sessionStorage` key is removed once the login page reads it. Accept invite uses the same memory for its "Sign in". Spec AC-2, AC-4, AC-5, AC-8, Data and transaction behavior.
2. **Account menu links before their pages exist**
   - Question: "Profile" (`/account/profile`, M2-07) and "Admin" (`/admin`, M2-03 and M2-04) have no pages yet. (A) show only name, email, role badge and Sign out; (B) show all three links now, so Profile and Admin show "page not found" until they are built.
   - Owner response: "b as we'll complete the milestone 2 once then push it for the review".
   - Final decision: (B). The menu shows "Profile" for everyone and "Admin" for staff only. The whole of M2 is finished before one review, so the 404s never reach a reviewer. Spec AC-10, Non-goals, Authorization behavior.
3. **Where staff land after sign-in while `/admin` has no page**
   - Question: (A) `/admin` now, as M2-08 Q6 says; (B) the home page until M2-04 builds the dashboard.
   - Owner response: "align all questions options accordingly" (follow the Q2 reason: M2 is reviewed once, when it is complete).
   - Final decision: (A). Staff go to `/admin` and customers to `/`, with `next` first. It is a 404 only until M2-04. Spec AC-2, Authorization behavior.
4. **One spec or two**
   - Question: the slice has 12 criteria (the skill suggests about ten). (A) keep one spec; (B) split forgot and reset password and accept invite into M2-01b.
   - Owner response: aligned with Q2 (as for Q3).
   - Final decision: (A). One spec, as named in the milestone. The pages share one frame, one set of field rules and one error mapping.
5. **Sign-up with an email that already has an account**
   - Question: the mockup shows "Email already registered" from a 422. But the API's Better Auth (1.7.18, email verification required) answers a sign-up with an existing email with a normal 200, so it does not reveal who has an account. The person sees "Check your email" and gets no email. (A) add "Already have an account? Sign in or reset your password." under "Check your email"; (B) A, plus an API follow-up that emails the existing account holder.
   - Owner response: aligned with Q2 (as for Q3).
   - Final decision: (B). The web adds the line now and keeps the 422 mapping as a fallback. The API follow-up is its own API slice: set `emailAndPassword.onExistingUserSignUp` to send "Someone tried to sign up with your email. Sign in or reset your password." It also corrects `docs/reference/auth-endpoints.md` (the duplicate sign-up answers 200, not 422). Spec AC-4, Dependencies.
6. **Google and Facebook buttons before M2-02**
   - Question: (A) leave them out until M2-02; (B) show them disabled with "Coming soon".
   - Owner response: aligned with Q2 (as for Q3).
   - Final decision: (A). No dead buttons. M2-02 adds them in the same milestone, before the review. Spec Non-goals.

## Findings recorded in the spec (no owner decision needed)

- Better Auth's `GET /verify-email` sends a malformed (not expired) token to `/verify-email` with no error, so the page shows "Your email is verified" although nothing changed. Sign-in still refuses the account ("Please verify your email first"). Spec Assumption 1.
- The web has `better-auth` 1.7.12 and the API has 1.7.18. Aligning them is a separate dependency change that needs the owner's approval. Spec Dependencies.
- With email verification required, Better Auth answers a sign-up for an existing email with a normal 200 and sends no email (it does not reveal who has an account). The API's `auth-endpoints.md` says 422; the web keeps a 422 mapping only as a fallback.
- The API's emails build their links on its `BETTER_AUTH_URL`, which is the web origin (M2-00 Q1). The links open `https://turacoventures.vercel.app/api/auth/...` and come back to the web pages through the rewrite.

## Assumptions (moved from the spec)

- A damaged (not expired) verify link still shows "verified". Sign-in then refuses, so no harm follows.
- The reset page does not show the email, because the token does not carry it.

## Build details (moved from the spec on November 18th, 2026, when it was shortened)

For Prompt B. These are suggestions for the build, not extra requirements.

- **Pages:** `src/app/(auth)/layout.tsx` holds the frame and the `<Toaster />`. Each `page.tsx` is a server component: it exports the noindex metadata, reads `searchParams` (a Promise in Next.js 16) and passes `next`, `token` or `error` as props, so the client forms need no `useSearchParams` Suspense boundary.
- **Route components:** `(auth)/_components/AuthFrame`, `AuthCard`, `ServerUnreachable`, `ResendLink`; `login/_components/LoginForm`, `NotVerifiedNotice`; `register/_components/RegisterForm`, `CheckEmail`; `forgot-password/_components/ForgotPasswordForm`; `reset-password/_components/ResetPasswordForm`; `verify-email/_components/VerifyEmail`; `accept-invite/_components/AcceptInvite`, `AcceptInviteForm`; `SiteHeader/AccountMenu`.
- **Hooks:** `use-me` uses the `['me']` key and `sessionApiClient.GET('/api/v1/me')`. A 401 means signed out (`null`) and is not retried; other failures are retried once; stale time is five minutes. Each mutation hook holds its react-hook-form + zod form, the busy flag and the error mapping, so components only render.
- **`src/lib/auth/index.ts`** (replaces `src/lib/auth/.gitkeep`): page links, `safeNextPath` (one leading `/`, no `//`, no `\`), `landingPathFor(role)`, `verifyCallbackURL(next)`, the zod rules, role labels typed `Record<Role, string>` from the generated enum, and `authErrorMessage` (Better Auth `code` first, then status). If the file nears 150 lines, the error mapping moves to `src/lib/auth/errors.ts`.
- **Better Auth codes:** `INVALID_EMAIL_OR_PASSWORD` (401), `EMAIL_NOT_VERIFIED` (403), "Account is deactivated" (403, message only), `INVALID_TOKEN` (400 on reset; also `?error=` on the reset redirect), and `TOKEN_EXPIRED`, `INVALID_TOKEN` or `USER_NOT_FOUND` as `?error=` on the verify redirect. Errors are `{ message, code }`, and 429 also sends `X-Retry-After`.
- **API down:** "server unreachable" means status 0 (no answer) or a 5xx without a Better Auth or API error body (the rewrite's bare 500).
- **Role enum:** `super_admin | sales | operations | accounts` today. `admin` arrives with API `M2-10` and `npm run generate:type`; typecheck then asks for its label.
- **Header data:** the `['me']` query is used rather than `getCurrentUser()` in the public layout, because reading cookies there would make every public page dynamic.
- **Initials:** the first letters of the first two words of the name.
- **`FormAlert`** moves from `src/app/(public)/_components` to `src/app/_components/shared`. Its test moves with it, and the three public imports change.
- **MSW:** a customer fixture next to `salesUser` in `src/test/handlers/me.ts`, plus new `src/test/handlers/auth.ts` (Better Auth routes on the page's origin) and `src/test/handlers/staff-invites.ts`.
- **Maestro:** `.maestro/10_auth/au01_sign_in.yaml` (tag `full`): sign in a seeded customer, see the account menu, sign out.

## Owner's steps (November 18th, 2026)

1. Answer the questions (done).
2. Approve the spec (done, Status: approved).
3. Build this slice (Prompt B).
4. API repo, when convenient: the Q5 follow-up slice (existing-account email and the `auth-endpoints.md` fix).

## Build notes (November 18th, 2026)

- Copy: the spec's error texts were aligned to the approved mockups before the tests (the deactivated text and the "too many" text per page).
- The header first asks Better Auth's `get-session` (200 `null` when signed out) and calls `/me` only with a session. The first version called `/me` straight away, and the browser logged its 401 as a console error on every signed-out page.
- "Keep me signed in" is a native checkbox, as on the mockup, so the shadcn `checkbox` was not added. `dropdown-menu` came from the shadcn CLI as is.
- `use-auth-submit` holds the shared "one request at a time, failure kind, Try again" logic for the five forms. After a success the form stays busy, so nothing is sent twice while the page moves on.
- `FieldFrame` gained a `labelAside` slot for "Forgot password?"; `FormAlert` moved to `_components/shared`; the public layout test now renders with the query provider, because the header reads the user through TanStack Query.

## Red results (moved from the spec on November 21st, 2026)

Each module was first written as a stub, so the tests failed on behaviour, not imports:

| Step | Result |
| --- | --- |
| `src/lib/auth` | 9 failed, 5 passed (the guards that drop unsafe paths) |
| `PasswordField`, `CheckboxField` | 4 failed: no field rendered |
| `use-me` | 3 failed; later 1 more for "no 401 when signed out" (it still called `/me`) |
| Header, `AccountMenu`, `use-sign-out` | 10 failed, 24 existing passed |
| Frame and login | 14 failed, 1 guard passed |
| Register, verify email, forgot and reset, accept invite | 10, 14, 15 and 12 failed |
| `failureOf` 400 field errors; token-less reset h1 | 1 failed each |

## AC-11 details (November 21st, 2026)

- Session IP: Better Auth 1.7.18 (API) trusts `x-forwarded-for` only when it holds one address, unless `advanced.ipAddress.trustedProxies` is set. The Vercel rewrite plus Render's proxy send a chain, so no IP is found and the session stores `""`. Its rate limiter then uses one shared bucket per path. API follow-up in `PROGRESS.md`.
- Staff badge: `AccountMenu` shows the badge and "Admin" for every role except `customer`. The super admin showed it; a second account did not. Its `/api/v1/me` answer (owner, November 21st, 2026) has `"role": "customer"`: it was never made staff, so no badge is correct. Staff accounts come only from invites (M2-06).
- A duplicate sign-up sends no email: expected (Q5 B); the email to the existing account holder is an API follow-up.
