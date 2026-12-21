# M8-08 Large screen scale: notes

## Origin

Owner, M3-08 round 3 review (December 2nd, 2026): "for the QHD screens the font sizes and spaces are too much".
Recorded as web `M8-08-large-screen-scale` in both repos the same day.

## Questions and answers (December 22nd, 2026)

The owner answered "keep suggestions - approved": both recommendations were taken and the spec approved.

- Q1 New sizes (example: the landing page on a 2560 px monitor has 20 px body text today).
  - A: QHD 112.5% (18 px), ultrawide 125% (20 px); about 10% smaller, content about 1300 and 1600 px.
  - B: QHD 118.75% (19 px), ultrawide 131.25% (21 px); about 5% smaller.
  - C: smooth growth from 16 px at 1920 px to 20 px at 3440 px, no steps; harder to match in the mockups.
  - Answer: A (recommended: a clear but gentle change).
- Q2 Who checks the signed-in screens (admin, account) at 2560 and 3440 px?
  - A: the agent checks public, sign-in and error pages; the owner checks admin and account in a browser.
  - B: the owner gives the agent test staff and customer accounts for the check (never stored in the repo).
  - Answer: A (as in M7-16; the agent lists the screens to look at).

## Visual check (December 22nd, 2026)

Local web and API with the seed data, Playwright at 2560 x 1440 and 3440 x 1440. Screenshots were saved outside the
repo (the agent's scratch folder), not committed.

| Width | Root | Content (container) | Result |
| --- | --- | --- | --- |
| 2560 px | 18 px | 1296 px (1368 with gutters) | no sideways scroll, nothing past the edge |
| 3440 px | 20 px | 1600 px (1680 with gutters) | no sideways scroll, nothing past the edge |

Pages checked by the agent: `/`, `/about`, `/contact`, `/destinations`, `/destinations/hunza-valley`, `/trips`,
`/trips/hunza-autumn-escape`, `/hotels`, `/transport`, `/request-quote`, `/privacy`, `/terms`, `/login`, `/register`,
`/forgot-password`, `/reset-password`, `/verify-email`, `/accept-invite`, `/403`, the 404 page. Mockups: `m1-01`,
`m1-03`, `m2-01`, `m3-03` show the same root sizes.

Finding (not caused by this slice): the full-width photos are smaller than the screen. Source widths: hero-hunza
1920, hero-hunza-2830 2048 (the name says 2830), slide-naran 1760, slide-fairy-meadows 1920, slide-valley 2048,
group-valley 1000, trip-shogran 1600, dest-naran-jalkhad 1080. On 2560 and 3440 px screens they are stretched, as
before. A fix needs larger photos (about 3000 px wide for the hero bands), a content task.

## Owner's check: admin and account (Q2 A)

Use a wide screen, or zoom out on a 1920 px screen: 75% shows the 2560 px layout, 50% the ultrawide and 4K layout
(3840 px). Look for: nothing cut off, no sideways scroll, text not too large, tables and dialogs fit.

- Admin: dashboard, leads list and a lead, quotation builder, trip runs list and one run (expenses, payments),
  reports, destinations / hotels / transport / trips / vendors lists and one form each, staff, reviews, bookings,
  visitors, IP blocks.
- Account: dashboard, quotes and one quote, bookings and one booking, itineraries, payments, reviews, profile.
- One dialog (destination Edit details) and one side sheet.
