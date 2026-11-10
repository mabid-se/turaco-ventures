# M1-01 Landing page - question and answer notes

Date: November 9th, 2026
Related spec: `docs/specs/M1-01-landing-page.spec.md`

## Q&A decisions

1. **How the page gets its data**
   - Question: should the server fetch the featured trips and destinations and refresh the page every five minutes, or should the browser fetch them on every visit?
   - Owner response: "server fetching - your recommendation"
   - Simple answer: with server fetching the page is built ahead of time and rebuilt in the background every five minutes. Example: you mark a new trip as featured at 10:00; visitors see it by about 10:05. Nobody waits for the API on Render's free plan to wake up (up to a minute), and search engines see the trips in the page. Browser fetching is always fresh, but visitors can stare at loading placeholders while the API wakes up, and search engines see no trips.
   - Final decision (recommended): server fetching in server components with `export const revalidate = 300` (five minutes). Each featured section loads on its own, so one failed call shows that section's error state and the rest of the page still renders. Spec Decision 1, "Data and transaction behavior".

2. **Photos from the API**
   - Question: `next/image` must know which hosts photos come from. The API seed uses `https://cdn.example.com/...`, which does not exist, and the storage choice (Supabase Storage or Cloudflare R2, API decision 14) is still open. What should the web do for now?
   - Owner response: "what's the suggestion for now?"
   - Simple answer (suggestion): the web keeps one list of allowed photo hosts, `IMAGE_HOSTS` in `src/lib/constants.ts`, starting with the live site `turacoventures.vercel.app`. The mockup's placeholder photos are copied to `public/images/web/`, so the live site serves them. The API's starter seed then points its photo URLs at them (for example `https://turacoventures.vercel.app/images/web/trip-naran.jpg`), so `next/image` resizes them and the landing looks like the mockup. A photo with no URL, or with a host that is not in the list (like today's `cdn.example.com`), shows a neutral block with a mountain icon, so a bad URL can never crash the page. When M3 chooses Supabase Storage or Cloudflare R2, that host joins `IMAGE_HOSTS` and real uploads replace the seed photos.
   - Final decision (recommended): accepted with the spec approval on November 9th, 2026 (spec Decision 2).
   - Owner action, if OK: a small seed change in the API repo pointing photo URLs at `https://turacoventures.vercel.app/images/web/...`, after this slice is deployed so the files exist.

3. **Trip length on the hero card**
   - Question: the mockup says "3 days, 2 nights", but the API sends only `durationDays: 3`. Show "3 days, 2 nights" (nights = days minus one) or only "3 days"?
   - Owner response: "3 days, 2 nights"
   - Final decision: "3 days, 2 nights" through a small `formatDuration(days)` helper in `src/lib/utils.ts`; a one-day trip shows "1 day". This is display text only, not a saved value. Spec AC-4, Decision 3.

4. **Slideshow library (Embla)**
   - Question: DESIGN.md names the shadcn Carousel, which needs Embla (a new dependency). A four-photo cross-fade needs no swiping, so the first suggestion was a small hand-written slideshow. Add Embla now instead?
   - Owner response: "if later 4 photo needs to be updated later then we should add embla now. or if embla is ultimately required later. we should use the same approaches across the app."
   - Simple answer: both are true. The hero photos are placeholders and will change, and the hotel and vehicle cards in M1-05 need swipeable photo carousels, which Embla does well. So one approach for every carousel in the app.
   - Final decision: the shadcn Carousel on Embla now, for the hero and later for M1-05. New dependencies: `embla-carousel-react`, `embla-carousel-fade` (cross-fade) and `embla-carousel-autoplay` (7 seconds, pause and play), all 8.6.0, MIT licence, React 19 supported. The hero photos are listed once in `HERO_SLIDES`, so adding, removing or reordering a photo changes only that list. Spec AC-3, Decision 4.

5. **Company phone numbers**
   - Question: the mockup's contact strip links +92 330 5978097 to WhatsApp, while the footer links it as a call. Is the second number on WhatsApp?
   - Owner response: "+92 305 3554532 and +92 330 5978097 both are correct, 305 is only whatsapp allowed. and 330 allows both whatsapp and phone call. This is decided and update it across docs (if req)"
   - Found while checking: the live footer and every mockup footer link +92 305 3554532 as a call (`tel:`), and the mockups label it "WhatsApp or call". Both are wrong now.
   - Final decision: +92 305 3554532 takes WhatsApp only and stays the main WhatsApp number (floating button, mobile menu, "Chat on WhatsApp"). +92 330 5978097 takes calls and WhatsApp and is the call number. A `tel:` link never uses +92 305 3554532. In the app: the contact strip shows "WhatsApp +92 305 3554532" (wa.me link) and "Call or WhatsApp +92 330 5978097" (`tel:` link); the footer links 305 to WhatsApp and 330 to a call; both come from one `CONTACT_NUMBERS` constant that replaces `PHONE_NUMBERS`. Spec AC-10, Decision 5.
   - Docs updated (November 9th, 2026): M1 milestone and `docs/requirements-full.md` (a note), `docs/PROGRESS.md` (decision and mockup follow-up), notes in specs M0-04 (footer AC-7 changes in M1-01) and M0-07. The API repo does not mention either number.
   - Follow-up: the mockups change only in a mockup task; the fix is listed in the mockup follow-up in `docs/PROGRESS.md`.

6. **Featured destinations with nothing to show or an error**
   - Question: the mockup shows these states only for trips. Show messages like the trips section, or hide the whole section?
   - Owner response: "Destinations are coming soon - your recommendation"
   - Final decision (recommended): empty state "Destinations are coming soon" with "We are adding new places every week. Tell us where you want to go and we will plan it." and a "Request a quote" link; error alert "We could not load destinations" with "Try again", as for trips. The empty line is new copy and the owner may change it. Spec AC-8, Decision 6.

## Not part of the answers

- `src/lib/api/generated/schema.d.ts` and `src/types/schemas.ts` changed during the session without the agent running the generator; `openapi/openapi.json` is unchanged, so it looks like `npm run generate:local` ran against the local API. Before committing, run `npm run generate:type` so the generated files match the committed `openapi.json`.
