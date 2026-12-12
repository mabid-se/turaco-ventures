# M7-06 Device testing and content review: notes

## Decisions (owner, December 12th, 2026)

The owner answered the five questions in chat with "keep your suggestions", so each takes the recommended option.

- **Q1 Phones: A.** The owner runs the checklist by hand on their own Android phone (Chrome) and a borrowed iPhone
  (Safari). Rejected: B (a free BrowserStack trial for older iPhones) and C (iPhone after launch). Reason: two real
  phones cover the two engines the requirement names (section 9, "Android Chrome, iOS Safari") at no cost.
- **Q2 Desktop browsers: B.** Chrome, Edge and Firefox on Windows. Firefox is free and uses a different engine, so it
  catches layout differences Chrome and Edge share. No Mac, so desktop Safari is not checked; the iPhone covers WebKit.
- **Q3 Email: A.** `turacoventures@gmail.com` stays for launch. The switch to a domain email stays in
  `docs/reference/open-items.md` ("Company email").
- **Q4 Lawyer: A.** The slice closes when the owner has read `/privacy` and `/terms` and confirmed them (AC-8). The
  lawyer review stays in `docs/reference/open-items.md` ("Legal review") as a go-live item.
- **Q5 Database content: A.** The text review (AC-9) covers text in the code only. Trips, destinations, hotels and
  photos are entered by the owner in the admin as launch data entry.

## Content to confirm

The owner raised no change to the "Content to confirm" table on December 12th, 2026. Each value is still checked
by hand during the build (AC-4, AC-6, AC-7).

## Fixed in the build (AC-5)

The guard test found three places that typed a contact detail instead of reading `src/lib/constants.ts`:
the contact page's search description (`src/lib/seo.ts`, the call number) and the Facebook and Instagram handles in
`ContactDetails` and `ContactStrip`. They now read `CALL_NUMBER`, `FACEBOOK_HANDLE` and `INSTAGRAM_HANDLE`. What
visitors see is unchanged.

## Text review (AC-9), December 12th, 2026

Read from a production build of 16 public and sign-in pages (header, footer, the 404). Trips, destinations, hotels
and vehicles come from the database and are left out (Q5 A). Nothing below is changed yet: each needs the owner's
yes or no. A changed line also changes its mockup (as M7-01 Q4 A).

| # | Where | Today | Why it may be wrong | Suggested |
|---|---|---|---|---|
| T1 | Home hero (`Hero.tsx`) | "Departures every Thursday" | The trips depart on other days too (Hunza: Sunday) | "Group departures every week" |
| T2 | Trips header (`TripsHeader.tsx`) | "Weekly group departures from Lahore and Islamabad" | Home says "from Islamabad"; every trip starts in Islamabad | "from Islamabad" |
| T3 | Home services (`ServicesSection.tsx`) | "Cars, Hiace vans and Coasters for 2 to 29 travellers" | `/transport` and About also list buses (up to 45) | "Cars, Hiace vans, Coasters and buses for 2 to 45 travellers" |
| T4 | About (`WhatWeOffer.tsx`) | "4x4 jeeps, coasters and buses" | "Coasters" is capitalised everywhere else | "Coasters" |
| T5 | Quote page (`QuoteHeader.tsx`) | "Four short steps, about a minute" | Home and About say "about two minutes" | "about two minutes" on all three |
| T6 | Destinations header (`DestinationsHeader.tsx`) | "...to the desert forts of Cholistan" | No Cholistan destination is listed | Keep if Cholistan goes live at launch; else "to the lakes of Kashmir" |
| T7 | About and home photo (`OurStory.tsx`, `FeaturedReviews.tsx`) | "6-day Skardu group at the Nanga Parbat viewpoint, March 2026" | Only right if it is a real Turaco group photo from that trip | Keep if real; else drop the caption |
| T8 | Home services (`ServicesSection.tsx`) | "Airport pickup in Islamabad and Lahore" | Confirm Lahore pickups are offered | Keep, or "Airport pickup in Islamabad" |

Seen and left as they are:

- The contact email shows only on `/privacy`, `/terms` and Google's company data, not on `/contact` or the footer.
  That matches the approved mockups (WhatsApp first).
- `/verify-email` opened without a link says "Your email is verified". The API sends people there only after a
  real verification and adds `?error=` when it fails, so nobody reaches it by mistake. No change.
- Screen-reader text such as ", step 1 of 4" reads correctly; it only looks odd in a plain text copy.
