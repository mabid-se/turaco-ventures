# M2-04 Admin dashboard v1: notes

Questions asked on November 25th, 2026, with the draft spec; the owner answered the same day.

## Q1 Links before M2-05

Bilal clicks "View new leads" today, but `/admin/leads` does not exist until M2-05.
Options: A link now (404 until M2-05, as the Profile link is today); B plain cards and rows, no "View all leads", M2-05 adds the links; C hold the M2-04 merge until M2-05.
Answer: B ("keep suggestion"). Merging to `main` deploys to production, so no dead links on the live site. M2-05 adds `/admin/leads?status=new` on the count card, `/admin/leads` on "View all leads" and `/admin/leads/<id>` on each row.

## Q2 Refresh

A website lead arrives while Ayesha has the dashboard open.
Options: A refresh on return to the tab and on "Try again"; B also every 60 seconds; C only on page load.
Answer: A ("keep suggestion. as TRPC auto invalidate the staled data on mount"). TanStack Query (which tRPC also uses) refetches stale data on mount and on window focus by default, so no extra code is needed. The dashboard queries go through the generated API client, not tRPC (AGENTS.md: business data comes from the API).

## Q3 Request line

The mockup shows "Trip · Naran, Kaghan & Babusar Top Tour" and "Hotel · Hunza, 2 rooms".
Options: A type, then trip title, else destination name, else typed destination, contact form leads "Message"; B as A plus the party size; C type only.
Answer: A. The list endpoint has no rooms or vehicle fields, so "2 rooms" is dropped.

## Q4 Status badge tones

The `m2-07` tones are placeholders until mockup round 3 (M2-08 Q12), not drafted yet.
Options: A use them now (New info, In discussion warning, Quoted secondary, Confirmed success, Cancelled and Invalid destructive, the rest outline); B wait for round 3.
Answer: A. The tones live in one lookup, so round 3 can change them in one place.
