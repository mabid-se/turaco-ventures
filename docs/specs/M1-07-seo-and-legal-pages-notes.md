# M1-07 SEO and legal pages - question and answer notes

Date: November 15th, 2026
Related spec: `docs/specs/M1-07-seo-and-legal-pages.spec.md`

## Q&A decisions

1. **Who writes the legal text**
   - Question: the agent drafts plain-English privacy and terms text from the outlines and the facts in the docs, and the owner reviews it (ideally with a lawyer); or the owner supplies the final text.
   - Owner response: "keep suggestion".
   - Final decision: the agent drafts the text; the owner reads it before go-live (a lawyer check is recommended) and `LEGAL_UPDATED_ON` is set to the day the owner approves it. Spec AC-9, AC-10, Decisions.
2. **The money rules in the terms**
   - Question: publish no numbers ("the advance and cancellation rules are in each quotation"), or fixed rules for everyone; and may the guide post group photos on social media, with an opt-out.
   - Owner response: "explain"; after the plain-words example (a family books Hunza for PKR 200,000 and cancels 5 days before): "Previously we're using these T&Cs" with the PDF of the printed form; later "which is better to keep .md or .pdf? if md align it accordingly". The Markdown export is kept as `docs/reference/trip-terms-original.md` (readable and searchable, text diffs); the PDF was moved out of the repo to the folder above it.
   - Final decision: the terms page is the owner's existing terms in plain English, every rule and its meaning kept (undertaking form with CNIC copy and thumb impression, seats, drugs, nature, cancellation by us with full refund, schedule changes, belongings, privately organised trips, accidents, violence and rudeness, the cancellation table), plus the website parts (quotes and PKR prices, website use, law, contact). The Urdu half is not published (English-only site) and neither is the personal number printed on the form. Group photos with an opt-out (A7) are accepted with the spec's approval. Spec Terms outline, Decisions.
3. **Privacy facts**
   - Question: (a) an email for privacy questions; (b) how long requests that never become a booking are kept; (c) may past enquirers get offers on WhatsApp.
   - Owner response: "explain"; after the example (Sara asks for a Skardu quote and never books): "for now we can use turacoventures@gmail.com but later when we get any new email (probably with paid domain) we'll update docs should be align".
   - Final decision: (a) `turacoventures@gmail.com`, kept once in `CONTACT_EMAIL` in `constants.ts` and shown on both legal pages and in the company JSON-LD. When the domain email exists, the constant, the spec text, the privacy page's "Last updated" date and `docs/reference/open-items.md` change together (an entry is added there in implementation). (b) and (c) take the recommendations, accepted with the spec's approval: requests that do not become a booking are kept up to 2 years, then deleted, or sooner on request; past enquirers may get trip news on WhatsApp and "STOP" ends it. The privacy page also covers the CNIC copy collected with the undertaking form (from the terms). Spec AC-8, AC-9, Privacy outline, Decisions.
4. **A mockup for the legal pages**
   - Question: build `/privacy` and `/terms` straight from the contact page style, or make a mockup first.
   - Owner response: "if we need a mockup then we can have it, if it's good to align it with contact page style then it's fine too".
   - Final decision: no mockup. Both pages use the approved contact page's navy title band and a single readable text column, through one shared `LegalPage` frame. Spec AC-9, AC-10, Mockup reference.
5. **Lighthouse performance**
   - Question: the milestone wants mobile performance and SEO both 90+. Gate SEO here and record performance, or fix performance in this slice too.
   - Owner response: "explain"; after the explanation (SEO is a checklist this slice covers; performance depends on photo sizes, fonts and the slideshow): "keep suggestion".
   - Final decision: this slice gates mobile SEO 90+ on `/` and one trip page and records the performance score; if it is under 90, a follow-up slice fixes the photos and fonts. Spec AC-12, Decisions.
6. **Two points in the existing terms**
   - Question: (a) the cancellation table has a gap (60 hours before the trip fits no row, and "3 days or more" also covers 10 days); read it as 7 days or more 10%, 3 to 6 days 30%, under 3 days down to 24 hours 50%, 24 hours or less or no-show 100%; and does it also apply to custom trips, hotels and transport? (b) the "not responsible for accidents" and "theft or loss" lines may not hold when the company itself is careless; keep their meaning and have a lawyer read them.
   - Owner response: "keep suggestion".
   - Final decision: (a) the recommended reading, shown with a worked example (PKR 20,000 paid, cancelled 5 days before, PKR 14,000 refunded); the table applies to group trips, custom trips, hotels and transport unless the quotation says otherwise. (b) Both lines are published with their meaning unchanged; a lawyer should read them before go-live. Spec Terms outline, Decisions.

## Owner note: search titles and descriptions

- Owner response: "I am not happy with the site details and titles somewhat, please make them SEO optimized to score max points. we're dealing from all over pakistan for all types of trips and soon we'll launch our international trips too".
- Final decision: every public page gets a new search title (search words first, "| Turaco Ventures" last) and a 120 to 160 character description naming real places or trip types, each page aimed at different searches so they do not compete; trip and destination pages build theirs from API data by fixed rules; `SITE_DESCRIPTION` drops "Domestic". Lighthouse's SEO score checks that titles and descriptions exist, not their words; the words are for Google's ranking and for clicks. International trips are not named until the first one is listed (A8), then a small follow-up changes the home, `/trips` and `/destinations` titles and `SITE_DESCRIPTION`. Spec AC-11, Non-goals, A8.

## Owner's steps (November 15th, 2026)

1. Spec approved (owner, November 15th, 2026: "approve the specs if there are no further questions").
2. Build this slice (Prompt B).
3. Read the drafted privacy and terms text before go-live (a lawyer check of the two liability lines is recommended), then confirm `LEGAL_UPDATED_ON`.
4. After deploy: run the AC-12 checks (visual, Maestro in the pull request, Schema Markup Validator, WhatsApp or Facebook link preview, Lighthouse).
