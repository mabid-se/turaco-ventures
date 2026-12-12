# M7-06 Device testing checklist (owner guide)

Spec: `M7-06-device-testing-and-content-review.spec.md` (AC-1, AC-2, AC-4, AC-7, AC-8). Decisions Q1 A and Q2 B.

## Before you start

1. Push the branch and open its Vercel preview. Phones reach the preview without your local network.
2. Have ready: your Android phone (Chrome), the borrowed iPhone (Safari), and Chrome, Edge and Firefox on Windows.
3. Use the test accounts from `.maestro/env/env` (a customer and a staff member). Never a real customer's account.
4. Write each result in the tables below: `pass`, or `fail: <one line>`. For a fail, take a screenshot and note the
   page and the device. Send me the fails; I fix each one with a test first (AC-10), or we log a follow-up slice.

## What to look at on every page

- Nothing is cut off, overlaps or makes the page scroll sideways.
- Text is readable; buttons are easy to tap (no mis-taps on a phone).
- The header menu opens and closes; the back button returns to the page before.
- Photos load; dark mode (the moon button) looks right.

## A. Public pages (phones: also turn the phone sideways once)

| # | Journey | Android Chrome | iPhone Safari | Chrome | Edge | Firefox |
|---|---|---|---|---|---|---|
| A1 | Home: hero slides, scroll to the bottom, footer links | | | | | |
| A2 | Trips: filter by "Families", open one trip, photo gallery | | | | | |
| A3 | Destinations: search "Hunza", open it, "Open in Google Maps" | | | | | |
| A4 | Hotels and Transport: filter, swipe a card's photos | | | | | |
| A5 | About, Contact, Privacy, Terms, and a wrong address such as `/trps` | | | | | |

## B. Leads (send at most one of each; mark them as tests in the admin afterwards)

| # | Journey | Android Chrome | iPhone Safari | Chrome | Edge | Firefox |
|---|---|---|---|---|---|---|
| B1 | Request a quote: all four steps, the spam check, the thank-you screen. Time it on a phone: under two minutes (M1-06 AC-12) | | | | | |
| B2 | Quick quote from a trip page ("Request a quote" on the trip) | | | | | |
| B3 | Contact form: send a short message | | | | | |

On the iPhone, check that tapping a field does not zoom the page and that the keyboard does not hide the field.

## C. Customer account

| # | Journey | Android Chrome | iPhone Safari | Chrome | Edge | Firefox |
|---|---|---|---|---|---|---|
| C1 | Sign in with email, then sign out | | | | | |
| C2 | Forgot password: the email arrives, the link opens a "choose a new password" page | | | | | |
| C3 | `/account`: trips, quotes and profile open; edit the phone number | | | | | |

## D. Staff (admin)

| # | Journey | Android Chrome | iPhone Safari | Chrome | Edge | Firefox |
|---|---|---|---|---|---|---|
| D1 | Sign in as staff, dashboard, open the sidebar menu | | | | | |
| D2 | Leads list: scroll the table sideways, open one lead | | | | | |
| D3 | Open one quotation and its share link | | | | | |
| D4 | Add an expense with a receipt photo taken with the camera | | | n/a | n/a | n/a |

## E. Phone only

| # | Check | Android Chrome | iPhone Safari |
|---|---|---|---|
| E1 | Tap WhatsApp +92 305 3554532: WhatsApp opens on that number (AC-4) | | |
| E2 | Tap "Call +92 330 5978097": the dialler opens with that number (AC-4) | | |
| E3 | On `/privacy`, tap turacoventures@gmail.com: the mail app opens (AC-4) | | |
| E4 | Footer Facebook and Instagram icons open Turaco's live pages (AC-7) | | |
| E5 | Install the staff app: Android "Install"; iPhone Share, "Add to Home Screen". It opens full-screen at the staff start page (M6-07 AC-9) | | |

## F. Your reading (AC-6, AC-8)

| # | Check | Result |
|---|---|---|
| F1 | Every value in the spec's "Content to confirm" table is right | |
| F2 | `/privacy` matches what the site does today | |
| F3 | `/terms` matches how you run trips today | |
| F4 | Your yes or no for each text finding in the notes file ("Text review") | |

## Already checked by the agent (December 12th, 2026, production build, Chromium)

AC-3: 16 public and sign-in pages at 375 and 1280 px; no console errors and no sideways scroll. The only console line
is the page's own 404 on `/trps`. Signed-in pages (account, admin) are covered by rows C and D above.
