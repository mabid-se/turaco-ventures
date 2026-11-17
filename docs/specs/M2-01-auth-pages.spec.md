# M2-01 Auth pages

Status: approved
Repo: web
Related spec: M2-00 (auth client, rewrites, proxy), M2-08 round 1 (the mockups). API: M2-01, M2-03, M2-05 (built).
Drafted: November 18th, 2026
Approved: November 18th, 2026 (owner). Shortened the same day to the spec writing rules, no behaviour change. Q&A and build details: `M2-01-auth-pages-notes.md`.
Built: November 18th, 2026. Waiting for the owner's review and AC-11 (after the deploy).

## Goal

Customers can create and verify an account, customers and staff can sign in, sign out and reset their password, and invited staff can set up their account. The pages follow the approved mockups `m2-01` to `m2-06` and the header menu.

## Non-goals

- Google and Facebook buttons (M2-02, Q6).
- Route guards, role checks and the 403 page (M2-03).
- The admin, dashboard and profile pages (M2-03, M2-04, M2-07). The menu already links to them (Q2).
- Sending a signed-in person away from `/login` or `/register`.
- Any API change (the Q5 follow-up is an API slice of its own), change of email, session list or account deletion.

## Acceptance criteria

AC-1 Frame
Given any of the six auth pages
When it opens on a phone or a desktop
Then it shows the chosen frame (photo beside the form from 1024 px, glass card on the photo below), no footer or WhatsApp button, the "Need help? WhatsApp us" line, and it is noindex.

AC-2 Sign in
Given `/login`, with or without `?next=/admin/leads`
When a person signs in with a correct email and password ("Keep me signed in" is ticked by default)
Then they go to `next` if it is a page on this site; otherwise staff go to `/admin` and customers to `/` (Q3).

AC-3 Sign-in problems
Given `/login`
When the password is wrong, the email is not verified, the account is deactivated, there are too many tries or the API is down
Then the matching message from Error behavior shows; for an unverified email, "Send the link again" sends a new link.

AC-4 Register
Given `/register`
When a visitor enters a name, an email and a password (no phone) and presses "Create account"
Then "Check your email" replaces the form, with "Send the link again", "Sign in" and "Already have an account? Sign in or reset your password." (Q5).

AC-5 Verify email
Given the link from the sign-up email
When `/verify-email` opens
Then a good link shows "Your email is verified" and a 5-second countdown to `/login`, with the email filled in if this browser remembers it (Q1). An expired or wrong link shows "This link has expired" with "Send a new link".

AC-6 Countdown control
Given the countdown on `/verify-email` is running
When the person presses "Sign in now", "Stay on this page" or any key, or moves the focus
Then "Sign in now" opens `/login` at once; the others stop the countdown for good ("Countdown stopped. Sign in when you are ready.").

AC-7 Forgot and reset password
Given `/forgot-password`, and later the link in the reset email
When the person asks for a link, then sets a new password
Then the forgot page shows "If an account exists for this email, we sent a link" for any address; the reset page shows "Password changed", or "This link has expired or was already used" with a link to ask again.

AC-8 Accept invite
Given `/accept-invite?token=...` from an invite email
When the invited person enters a name and a password and presses "Create my account"
Then "Your account is ready" shows with "Sign in". Before that the page shows the email, role and expiry date; an expired or unknown link shows its own card instead of the form.

AC-9 Header
Given any public page
When the visitor is signed out, or signed in and opens the account menu
Then signed out shows "Sign in" to `/login?next=<this page>` (also in the mobile menu); signed in shows name, email, Profile and Sign out, plus the role badge and "Admin" for staff (Q2). Sign out keeps the page and shows "You are signed out".

AC-10 Forms
Given any auth form
When it is sent with empty or wrong fields, or the button is pressed twice
Then errors show under the fields before any request, the button is busy and sends once, and the form works by keyboard and screen reader (labels, `aria-invalid`, password show or hide with `aria-pressed`).

AC-11 Live check (manual, carried from M2-00)
Given the slice is live on `turacoventures.vercel.app`
When the owner signs in and out
Then the session cookie sits on the site's own domain, the header shows the right role, and the newest session row has the owner's public IP address.

## Affected modules

- New route group `(auth)` with its own layout: `login`, `register`, `forgot-password`, `reset-password`, `verify-email` and `accept-invite`, each with a route-local `_components` folder.
- New hooks: `use-me`, `use-sign-in`, `use-sign-up`, `use-password-reset`, `use-resend-verification`, `use-verify-countdown`, `use-staff-invite`, `use-sign-out`.
- New shared: `form/PasswordField`, `form/CheckboxField`. `FormAlert` moves here from `(public)/_components`.
- New shadcn primitive: `dropdown-menu` (no new npm package; it uses the installed `radix-ui`). "Keep me signed in" is a native checkbox, as on the mockup.
- New `src/lib/auth/index.ts`: the auth links, the safe `next` check, the field rules and the error messages.
- Changed: `SiteHeader` (new `AccountMenu`), `MobileMenu`, and the MSW handlers in `src/test/handlers`.
- Mockups: `m2-01` to `m2-06` (frame `split-glass`, verify design B) and the header of `m1-01`. After the build: `visual-check` at 375 and 1280 px, then `accessibility-audit`.

## API contract

Generated client (`/api/v1`) and the Better Auth client (`/api/auth`), both on the site's own domain (M2-00):

| Operation | Request | Answers used |
| --- | --- | --- |
| `getMe` | `GET /me` | 200 user with role; 401 signed out |
| `getPublicStaffInvite` | `GET /public/staff-invites/{token}` | 200 `email`, `role`, `expiresAt`, `expired`; 404; 429 |
| `acceptStaffInvite` | `POST .../accept`: `name`, `password` | 201; 400 field errors; 404; 429 |
| `signIn.email` | `email`, `password`, `rememberMe` | 200; 401; 403 (not verified or deactivated); 429 |
| `signUp.email` | `name`, `email`, `password`, `callbackURL` `/verify-email` | 200, also for an existing email (Q5); 429 |
| `sendVerificationEmail` | `email`, `callbackURL` | 200; 429 |
| `requestPasswordReset` | `email`, `redirectTo` `/reset-password` | 200; 429 |
| `resetPassword` | `newPassword`, `token` | 200; 400 invalid token |
| `signOut` | none | 200 |

The email links come back to `/verify-email` (with `?error=` when they fail) and `/reset-password?token=`.

## Data and transaction behavior

- The web stores no user or token. The only browser state is the `['me']` query and the email from sign-up or invite in `sessionStorage` (Q1), removed once it is used.
- `['me']` is filled after sign-in and cleared on sign-out, and the page then refreshes. The header asks Better Auth's session first and calls `/me` only with a session, so signed-out visits cause no 401.
- `next` is used only when it is a path on this site (one leading `/`). Anything else is dropped.
- The "Send" link buttons wait 30 seconds after a send.

## Authorization behavior

- All six pages are public and noindex.
- The invite page cannot choose the role. The API uses the role stored with the invite.
- The landing page and the "Admin" link are not security. The proxy, M2-03 and the API guard `/admin`.

## Error behavior

Texts follow the approved mockups (aligned on November 18th, 2026, at the start of the build).

| Case | What the person sees |
| --- | --- |
| Field rules | Email must be valid; password 8 to 128 characters (login: not empty); name 1 to 100; "Please check the marked fields." above the form |
| Wrong email or password | "Invalid email or password"; the password is cleared |
| Email not verified | "Please verify your email first" with "Send the link again" |
| Account deactivated | "This account has been deactivated. If you think this is a mistake, message us on WhatsApp." |
| Too many tries (429) | Login: "Too many sign-in attempts. Please wait a few minutes, then try again."; forgot password: "Too many requests. ..."; invite: "Too many attempts. Please wait an hour, then try again."; others: "Too many attempts. Please wait a few minutes, then try again." |
| API down or asleep | "We could not reach the server. Please try again in a minute." with "Try again" (it repeats the request) |
| Expired or used link | The page's own card (AC-5, AC-7, AC-8) |
| Invite field errors (400) | The API's message under name or password |
| Anything else | "Something went wrong. Please try again." |
| Header cannot load the user | The signed-out header; the site keeps working |
| Sign out fails | Toast "We could not sign you out. Please try again." |

## Observability behavior

The forms log nothing; emails, names, passwords, tokens and cookies are never logged. No analytics or error tracking yet (M7).

## Decisions (owner, November 18th, 2026)

- Q1 B: the email is remembered in this browser only, never in the URL.
- Q2 B: the menu shows Profile and Admin now, because M2 is reviewed only once it is complete.
- Q3 A: after sign-in, staff go to `/admin`.
- Q4 A: one spec.
- Q5 B: an "Already have an account?" line now; the API email later.
- Q6 A: no social buttons until M2-02.

## Open questions

None.

## Test evidence

Plan (test files sit next to their components and hooks):

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component, unit | `AuthFrame`: help line, no footer; each page: noindex metadata |
| AC-2 | Unit, hook, component | safe `next`; landing per role; sends `rememberMe`; goes to `next` |
| AC-3 | Unit, component | each message in Error behavior; resend for unverified; "Try again" |
| AC-4 | Hook, component | sends the verify callback; "Check your email" with focus; email remembered |
| AC-5 | Component | verified card; prefilled login; expired card with "Send a new link" |
| AC-6 | Hook (fake timers) | opens login after 5 s; each stop action stops it for good |
| AC-7 | Hook, component | same sent text for any address; "Password changed"; expired card |
| AC-8 | Hook, component | checking, form, ready, expired, invalid and 429 cards; field errors |
| AC-9 | Hook, component | `use-me` 401 is signed out; Sign in link; menu per role; sign out toast |
| AC-10 | Component | `PasswordField` and `CheckboxField`; busy button; convention tests green |
| AC-11 | Manual | Cookie domain, role, session IP, recorded here |

Maestro: `.maestro/10_auth/au01_sign_in.yaml` (tag `full`), run at the milestone end against the test API.

Red (November 18th, 2026; each module first as a stub, so tests failed on behaviour, not imports):

| Step | Result |
| --- | --- |
| `src/lib/auth` | 9 failed, 5 passed (the guards that drop unsafe paths) |
| `PasswordField`, `CheckboxField` | 4 failed: no field rendered |
| `use-me` | 3 failed; later 1 more for "no 401 when signed out" (it still called `/me`) |
| Header, `AccountMenu`, `use-sign-out` | 10 failed, 24 existing passed |
| Frame and login | 14 failed, 1 guard passed |
| Register, verify email, forgot and reset, accept invite | 10, 14, 15 and 12 failed |
| `failureOf` 400 field errors; token-less reset h1 | 1 failed each |

Green (November 18th, 2026): `npm test` 151 files, 805 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` exit 0 (on the second run: the first stops once with a Next.js security notice, see `PROGRESS.md`).

Browser check (`next start`, local API): the six pages at 375 and 1280 px match the frame of the mockups (screenshots in `.playwright-mcp/m2-01/`), no sideways scroll, all noindex, no console errors on a signed-out public page. AC-11 is open until the deploy.
