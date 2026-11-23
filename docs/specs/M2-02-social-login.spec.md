# M2-02 Social login

Status: implemented
Repo: web
Related spec: M2-01 (auth pages), M2-01c (signed-in redirects), M2-00 (rewrites), M2-08 round 1 (mockups). API: M2-01 (Better Auth, Google and Facebook).
Drafted: November 23rd, 2026. Questions answered by the owner the same day (Decisions).
Approved: November 23rd, 2026
Built: November 23rd, 2026 (branch `M2-02-SocialLogin`); merged in pull request #47 after CI passed.
Implemented: November 24th, 2026 (AC-7 below).

## Goal

Customers and staff can sign in with Google or Facebook from `/login` and `/register`, as in the approved mockups `m2-01` and `m2-02`. It works on the live site, which closes the M2 acceptance line "Google and Facebook login work in production".

## Non-goals

- Linking or unlinking Google or Facebook on the profile page (M2-07 or later), and Apple sign-in (mobile apps).
- No social buttons on `/accept-invite`: invited staff set a password there.
- Any API change, and any change to the Google or Facebook app settings (owner, API guide `oauth-setup.md`).
- The privacy page line about Google and Facebook sign-in: its own later web task, `M2-11-social-sign-in-privacy-note` (Q2).

## Acceptance criteria

AC-1 Buttons
Given `/login` or `/register`
When the page opens
Then "Continue with Google" and "Continue with Facebook" (register: "Sign up with ...") show above an "or with your email" divider, with the brand icons and no "M2-02" badge.

AC-2 Start
Given either button
When the person presses it
Then both buttons turn busy, one request starts the sign-in, and the browser goes to the Google or Facebook page.

AC-3 Back on the site
Given the person approves at Google or Facebook
When they come back
Then they land as after an email sign-in (M2-01 AC-2): a safe `next` from `/login`, otherwise staff to `/admin` and customers to `/`.

AC-4 New person
Given an email with no account yet
When they sign in with Google or Facebook
Then the API creates a customer account and they land on `/` with no verification email and no extra form.

AC-5 Failure
Given the sign-in fails or is cancelled at Google or Facebook
When the person comes back
Then `/login` shows the matching message from Error behavior above the form, keeps `next`, and the message is gone after a reload.

AC-6 Start fails
Given the API is down, asleep or answers 429 when a button is pressed
When the request fails
Then the M2-01 message shows ("We could not reach the server..." with "Try again", or the sign-in 429 text) and the buttons work again.

AC-7 Live check (manual)
Given the slice is live on `turacoventures.vercel.app`
When the owner signs in once with Google and once with Facebook
Then each lands on the right page with the session cookie on the site's own domain, and the header shows the right name and role.

## Affected modules

- `src/app/(auth)/login` and `register` `_components`: a new `SocialButtons` block, shared by both pages.
- `src/app/_components/shared/icons/BrandIcons.tsx` (Google glyph), `src/lib/auth` (the failure messages), a new hook `use-social-sign-in`, MSW handlers.
- Mockups `m2-01` and `m2-02` (reference only, not edited).

## API contract

Better Auth client (`/api/auth`) on the site's own domain (M2-00). No generated-client change.

| Operation | Request | Answers used |
| --- | --- | --- |
| `signIn.social` | `provider` (`google` or `facebook`), `callbackURL` `/login?next=...`, `errorCallbackURL` `/login?next=...` | 200 with the provider `url`; 404 provider not set up; 429 |
| Callback (API, not called by the web) | `GET /api/auth/callback/{provider}` | Redirect to `callbackURL`, or to `errorCallbackURL` with `?error=<code>` |

## Data and transaction behavior

- After a good sign-in the person comes back to `/login`, and the M2-01c redirect sends them on (AC-3). No new landing logic.
- The web stores nothing new: no token, no provider data. The `['me']` query loads as after an email sign-in.
- `next` is passed only when safe (M2-01 rule). The `error` value is read once, then removed from the address.

## Authorization behavior

- Both pages stay public and noindex. The API sets the role: a new person is always a customer (AC-4).
- A staff member whose staff email is their Google email signs in as staff (Q3). The API, not the button, is the gatekeeper.

## Error behavior

| Case (`error` code) | What the person sees |
| --- | --- |
| Cancelled (`access_denied`) | "Google or Facebook sign-in was cancelled. Try again, or sign in with your email." |
| Email already has an account (`account_not_linked`) | "This email already has an account. Sign in with your email and password." (Q1) |
| No email shared (`email_not_found`) | "Facebook did not share your email address. Please sign in with your email instead." |
| Took too long or another tab (`state_mismatch`, `please_restart_the_process`) | "That sign-in took too long. Please try again." |
| Account deactivated | M2-01 deactivated message |
| Provider not set up (404 on start) | "Google sign-in is not available right now. Please sign in with your email." (Facebook alike) |
| Anything else | M2-01 "Something went wrong. Please try again." |

## Observability behavior

Nothing is logged in the browser: no codes, emails or tokens. No analytics or error tracking yet (M7).

## Assumptions

- Codes come from the API's Better Auth 1.7.18 callback. Facebook does not mark emails as verified, so Facebook stops at `account_not_linked` for an email that already has a password account; Google links it.
- Deactivated account (found in the build): the API's session guard raises its error without a `code`, so Better Auth shows the API's own 403 instead of returning to `/login`. The web already maps any code naming "deactivated"; the API follow-up adds one (`PROGRESS.md`).
- Both apps are published and list the production callback URLs (`.../api/auth/callback/google` and `.../facebook`) (Q4).

## Decisions (owner, November 23rd, 2026)

- Q1 A: Facebook with an email that already has a password account shows "This email already has an account..." (Error behavior); no API change.
- Q2 B: the privacy page line waits for its own web task `M2-11-social-sign-in-privacy-note`, logged in `PROGRESS.md` and the milestone file.
- Q3 A: staff may sign in with Google when it matches their staff email; no change.
- Q4 A: both apps are published with the production callback URLs, so AC-7 can run once the slice is live.

## Open questions

None.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component | `SocialButtons`: two buttons, labels per page, divider; both pages render it |
| AC-2 | Hook, component | sends the provider and both URLs; buttons busy; one request on double press |
| AC-3 | Hook, page | the return pages keep a safe `next` and drop an unsafe one; signed in, `/login` moves on |
| AC-4 | Manual, API | AC-7 sign-ins; a new social user is a customer (API M2-01) |
| AC-5 | Component | each `error` code shows its message; `next` kept; address cleaned |
| AC-6 | Hook, component | 429 and network failure messages; "Try again"; buttons enabled again |
| AC-7 | Manual | Google and Facebook on the live site, recorded here |

Red (November 23rd, 2026), 5 files: 6 tests failed on missing behaviour (`socialFailureOf is not a function`, 404 read as `unknown`, no Google or Facebook buttons on `/login` and `/register`); the hook and `SocialButtons` files failed on their missing modules. The AC-3 redirect test passed already (M2-01c).

Green: 154 files, 847 tests; lint, typecheck, format check and build clean. Browser check (production build) at 1280 px `/login?error=account_not_linked` (message shown, address kept only `next`) and 375 px `/register`: match the mockups; screenshots in `.playwright-mcp/m2-02/`.

AC-7 (November 24th, 2026, live site, owner): signed in with Facebook and with Google, both successful. The cookie domain, the header details and a brand-new account (AC-4) were not checked separately; the thorough M2 test at the end of the milestone covers them (M2-01 Q7).

## Implementation notes

- The buttons live in `(auth)/_components/SocialButtons`; their messages sit in `FailureAlert` with the M2-01 ones.
- Better Auth's client opens the provider page itself; the buttons stay busy until the browser leaves.
- Every outcome returns to `/login?next=...`, so M2-01c's redirect does the landing (no new landing code).
