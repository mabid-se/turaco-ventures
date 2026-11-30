# M2-07 Profile page: notes

## Checked on November 30th, 2026

- API M2-05 (`GET` and `PATCH /me`) and M2-14 (second phone, city, preferred contact, emergency contact, date of birth, `lastSignInAt`, `signInMethods`) are built. The web's generated client already has them (`MeResponseDto`, `UpdateMeDto`, generated during M2-06).
- `PATCH /me` takes the phones as a country code plus a local number; `GET /me` answers in E.164 (`+923001234567`). `null` clears a field; the emergency contact is one object, so `null` clears its name and phone together.
- Shared parts already built: `PhoneField`, `CityField` (with "Other city"), `ChoiceField`, `PasswordField`, `DateField`. `DateField` has only an earliest date, so date of birth needs a latest date (today) and month and year dropdowns.
- `requireUser()` in the account layout already reads `GET /me` on the server; `PROFILE_PAGE_LINK` (`/account/profile`) is in the header and admin user menus from M2-03, but the page does not exist yet.
- Change password goes through Better Auth (`currentPassword`, `newPassword`, `revokeOtherSessions`); a wrong current password answers `INVALID_PASSWORD`.
- The mockup shows "Details saved", "Password changed" and both failures as panels inside their card. AGENTS.md says forms use a toast on success or failure (Q1).
- The milestone file's M2-07 line has a stray character that splits `M2-14-profile-fields-and-avatars` over two lines; left as it is (outside this slice).

## Questions and owner answers (November 30th, 2026)

### Q1 Where "Details saved" shows

Amna changes her city and presses Save. Where does she see that it worked?

- A: a panel inside the card, as the approved mockup.
- B: a toast, as AGENTS.md says for forms.
- C: both.
- Recommended: A, next to the button she just pressed on a long page; failures stay inline as the mockup. The same for "Password changed".

Owner: A.

Result: "Details saved" and "Password changed" show inside their card, with no toast; the failure messages also stay inside the card. This page is an exception to the AGENTS.md toast rule, as the approved mockup shows.

### Q2 Leaving with unsaved changes

Bilal edits his second phone and clicks "Back to admin" without pressing Save.

- A: no warning; the change is lost.
- B: the browser's "Leave site?" prompt, on reload or closing the tab only.
- C: B, plus a dialog on links inside the site.
- Recommended: A for now; the "You have unsaved changes" line above Save already warns him.

Owner: A.

Result: no warning when leaving the page; the "You have unsaved changes" line is the only warning.
