# M2-07 Profile page

Status: implemented
Repo: web
Related spec: M2-03 (account guard, `PROFILE_PAGE_LINK`), M2-13 (searchable fields). API: M2-05 (profile endpoints), M2-14 (profile fields, `lastSignInAt`, `signInMethods`), both built.
Drafted: November 30th, 2026. Notes: `M2-07-profile-page-notes.md`.
Approved: November 30th, 2026 (owner)
Implemented: November 30th, 2026. Still open: the Maestro run and the 375 and 1280 px visual check (both need the test API and a signed-in customer).

## Goal

Any signed-in person gets `/account/profile`: they edit their details, see their account facts and change their password, as the approved mockup `m2-12-profile.html` (decision 35).

## Non-goals

- Photo upload, changing the email, deleting the account, or linking and unlinking Google or Facebook.
- Setting a first password for someone who only signs in with Google or Facebook.
- Stats on this page (M4-08), and showing these fields to staff anywhere else (API M2-14 Q3).

## Acceptance criteria

AC-1 Page and access
Given any signed-in role, When they open Profile from the header or admin user menu, Then `/account/profile` shows in the public frame, noindex.
Staff also get "Back to admin"; a signed-out visitor goes to `/login?next=/account/profile` (M2-03).

AC-2 Profile band
Given the person's `GET /me`, When the page renders, Then the band shows "Your profile", the photo or initials, the name, the email, the role badge (staff only) and the city when set.

AC-3 Details form
Given the person's saved details, When the form renders, Then every field of UI states shows its saved value; a city outside the list shows "Other city" with "Which city?" filled in.
Save is off and the line reads "No changes yet" until a value changes; then it reads "You have unsaved changes".

AC-4 Save details
Given changed details, When the person presses Save, Then one `PATCH /me` sends only the changed fields ("Saving", no second send).
"Details saved" shows in the card (Q1 A), and the band and the header menu show the new name and city without a reload.

AC-5 Clearing fields
Given saved values, When the person presses "Remove phone", empties the second phone, city or date of birth, or empties both emergency fields, Then Save sends `null` for that field.
With no phone the hint "No phone yet. Add one so we can reach you on WhatsApp." shows.

AC-6 Field checks
Given a bad value (empty name, a phone the shared phone rules refuse, half an emergency contact, a date after today), When the person presses Save,
Then nothing is sent and the inline error shows under that field; a 400 from the API shows its message under the field it names.

AC-7 Account facts
Given the person's `GET /me`, When the Account card renders, Then it shows the email with "Verified", "Customer since" (staff: "On the team since"), "Last signed in" and the three sign-in methods, each "Connected" or "Not connected".

AC-8 Change password
Given a person with `email` in `signInMethods`, When they fill the three password fields and press "Change password",
Then one Better Auth request is sent ("Changing"), the form clears and "Password changed" shows; with "Sign out of my other devices" ticked (the default) it adds "Your other devices were signed out."

AC-9 Password errors
Given the password form, When a field is empty, the new password has under 8 characters, the two new passwords differ, or the current one is wrong,
Then the matching inline error of UI states shows and the typed values stay.

AC-10 Social-only account
Given `signInMethods` without `email`, When the Password card renders, Then it shows "You sign in with Google" (or Facebook) and its line, and no password form.

AC-11 Failures and motion
Given a failed request, When it fails, Then the matching row of Error behavior shows. Popovers, status messages and the cards move as DESIGN.md "Motion", and not at all with reduced motion.

## UI states

| Part | Shows (the mockup's words) |
| --- | --- |
| Contact | Name; Phone with "Remove phone"; Second phone (optional), "For example a family member who travels with you."; Preferred contact WhatsApp or Call |
| About you | "Only you and our team see these."; City (the shared city list with "Other city"); Date of birth (calendar with month and year dropdowns, 1900 to today) |
| Emergency contact | "Someone we call if something happens on a trip."; Name ("For example your brother or a friend"); Phone |
| Password | Current password, New password ("At least 8 characters."), Confirm new password, the sign-out box and its line |
| Inline errors | "Enter your name"; "Enter a phone number like 300 1234567"; "Enter both a name and a phone, or leave both empty"; "Choose a date before today"; "Your current password is not right"; "Use at least 8 characters"; "The two passwords do not match" |
| Last signed in | Date and time, like "November 25th, 2026, 9:12 PM" |

## Affected modules

- New route `src/app/(public)/account/profile` (page and `_components`: band, details form, account card, password card).
- `src/hooks`: profile save and change password; `use-me` cache updated after a save.
- Shared form parts: `DateField` gains a latest date and month and year dropdowns; `PhoneField`, `CityField`, `ChoiceField`, `PasswordField` reused.
- MSW handlers for `PATCH /me` and `change-password`; Maestro flow in `.maestro`; mockup `m2-12-profile.html` (reference only).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getMe` `GET /api/v1/me` | none | 200 `MeResponseDto` (all fields above); 401 |
| `updateMe` `PATCH /api/v1/me` | changed fields only: `name`; `countryCode` + `phoneNumber`; `secondCountryCode` + `secondPhoneNumber`; `city`; `preferredContact`; `emergencyContact { name, countryCode, phoneNumber }`; `dateOfBirth`; `null` clears | 200 `MeResponseDto`; 400, 401 |
| Better Auth `changePassword` `POST /api/auth/change-password` | `currentPassword`, `newPassword`, `revokeOtherSessions` | success; `INVALID_PASSWORD`; 429 |

## Data and transaction behavior

- The page reads the user on the server (`requireUser`), so there is no loading state for the first render.
- The form starts from the saved values; the saved E.164 phones are split back into country code and number for `PhoneField`.
- After a save, the answer replaces the `['me']` query and the page's server data is refreshed; the form resets to the saved values.
- Buttons are off while their request runs (no double submit); no optimistic updates.

## Authorization behavior

| Who | Page | Extras |
| --- | --- | --- |
| Customer | yes | none |
| Super admin, admin, sales, operations, accounts | yes | "Back to admin", role badge |
| Signed out | `/login?next=/account/profile` | none |

Hiding a control is not security: the API changes only the caller's own row.

## Error behavior

| Case | What the person sees |
| --- | --- |
| Save fails (network, 5xx) | "We could not save your details. Check your connection and try again."; the form keeps its values |
| Password change fails (network, 5xx) | "We could not change your password. Check your connection and try again." |
| 429 on password change | "Too many attempts. Please wait a few minutes, then try again." (the sign-in pages' text) |
| 401 on either | Sent to `/login?next=/account/profile` |
| The first `GET /me` fails | The app-wide error page "We could not reach the server" (M2-03) |

## Observability behavior

No new logging. No names, phones, dates of birth or passwords in logs or the console; no console errors.

## Assumptions

- The date of birth calendar opens on January 2000 while empty; "Last signed in" uses the date and the clock time helpers.
- A Facebook-only person sees the same card as Google, naming Facebook; with both, "You sign in with Google and Facebook".

## Decisions (owner, November 30th, 2026)

- Q1 A: "Details saved" and "Password changed" show as a panel inside their card, as the mockup (no toast); failures stay inline too.
- Q2 A: no warning when leaving with unsaved changes; the "You have unsaved changes" line is the warning.

## Implementation notes

- `DateField` gained a latest date, Month and Year dropdowns in the caption, and a label-row control (the "Clear" link that empties the date of birth).
- `CityField` can drop its trip-start hint. Picking "Other city" and leaving "Which city?" empty clears the city.
- Removed a stray `console.log('')` from `ChoiceField`'s chip variant (left in M2-06), with a test.
- "Last signed in" shows "Not yet" when `lastSignInAt` is `null`.
- `holdAnswer()` in `src/test/render.tsx` holds a mocked answer, so the "Saving" and "Changing" checks do not race the request.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Page | renders for a customer and for staff; "Back to admin" for staff only; noindex |
| AC-2 | Component | band with photo or initials, role badge for staff, city when set |
| AC-3 | Component | saved values in every field; other city filled; Save off and the two lines |
| AC-4 | Component (MSW) | only changed fields sent; "Saving"; one request; saved state; `['me']` updated |
| AC-5 | Component (MSW) | `null` sent for each cleared field; no-phone hint |
| AC-6 | Component (MSW) | each inline error, nothing sent; a 400 shown under its field |
| AC-7 | Component | email "Verified"; both "since" labels; last sign-in; methods connected or not |
| AC-8 | Component (MSW) | one request with `revokeOtherSessions`; "Changing"; form cleared; both messages |
| AC-9 | Component (MSW) | empty, short, mismatch and wrong-password errors; values kept |
| AC-10 | Component | Google-only and Facebook-only cards; no form |
| AC-11 | Component (MSW) | both failure alerts; 429 text; 401 to `/login`; motion classes with the reduced-motion fallback |
| AC-1, AC-4, AC-8 | Maestro | a customer edits the city and saves, then changes the password |
| `DateField` | Component | latest date respected; month and year dropdowns |

Red (before the code): `DateField` 2 failed (no dialog "Choose the date of birth"; no Month or Year dropdown); `CityField` 1 failed (the hint still described the field); `ChoiceField` 1 failed (`console.log` called); `profile.test.ts`, `DetailsForm`, `PasswordCard`, `ProfileView` and the page failed to load (module not found).

Green: 189 test files, 1148 tests passing (1099 before this slice). `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm run build` clean. Maestro flow `.maestro/10_auth/au03_profile.yaml` written, not run (needs the test API).
