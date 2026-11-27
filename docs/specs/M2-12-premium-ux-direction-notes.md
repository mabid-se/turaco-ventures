# M2-12 Premium UX direction - question and answer notes

Date: November 27th, 2026
Related spec: `docs/specs/M2-12-premium-ux-direction.spec.md`

## Q&A decisions

1. **Scroll motion on public pages**
   - Question: should anything move as a visitor scrolls (for example, trip cards on the home page fading up as you reach them)? (A) no scroll motion; (B) a one-time fade up per section, public pages only; (C) B plus parallax on the hero photo. Recommended B.
   - Owner response: "1 c - what's your suggestion".
   - Agent's suggestion: C works if the parallax is limited: only on photo heroes, from 1024 px with a mouse, never on phones (it stutters and drains the battery there and can upset people who get motion sickness), and both effects off with reduced motion. Lists and table rows never reveal on scroll, so long lists do not feel slow. Built with the browser's own scroll-linked CSS, no script; browsers without it show the page still.
   - Final decision: (C) with those limits (D1). Spec Motion kinds and Assumptions.
2. **Motion in admin**
   - Question: staff use admin all day (for example, Bilal opens 40 leads a day). (A) the same motion kinds as public pages; (B) the same kinds, but no scroll reveal and overlays at 150 ms. Recommended B.
   - Owner response: "2 a nice grow/shrink tranisitions can also work".
   - Final decision: (A), plus grow and shrink transitions: dialogs and dropdowns grow in and shrink back, buttons shrink slightly when pressed, and panels that open in place (sidebar rail, accordions, "More filters") grow and shrink smoothly (D2). Admin has no photo heroes, so no parallax. Spec Motion kinds.
3. **Revising `m2-07` (dashboard) and `m2-08` (403)**
   - Question: (A) polish the approved layout A in place to the `m2-09` and `m2-10` level; (B) show three new options to choose from. Recommended A.
   - Owner response: "3 b".
   - Final decision: (B). A "Design" switch shows three options; after the owner chooses, the others stay in the file with the switch commented out, as in M2-08 (D3). Spec AC-8 and Rounds.
4. **Page-to-page transitions**
   - Question: should moving between pages cross-fade (for example, `/trips` to a trip page)? (A) not now, look again in M7; (B) public pages only; (C) every page. Recommended A (browser and Next.js support are still experimental).
   - Owner response: "4 keep suggestion".
   - Final decision: (A), looked at again in M7 (D4). Spec Non-goals.
5. **How far the public refresh goes**
   - Question: for example, the trip cards on `m1-04`. (A) motion, dropdowns, the joined phone field and small polish (spacing, hover depth); (B) also redesign cards and sections. Recommended A (M1 is live; B means a larger app slice).
   - Owner response: "5 keep suggestion".
   - Final decision: (A) (D5). Spec Non-goals and AC-6.

Spec approved by the owner on November 27th, 2026 ("approved").

6. **Does the scroll fade up run only once? (asked during round 1)**
   - Question: on the home page, "Popular trips" fades up as you scroll to it; you scroll back to the top and down again. (A) it fades up again each time it comes into view, done by the browser's own scroll-linked CSS with no script, light on cheap phones and never stuck hidden; (B) only the first time, as D1 said, with a small script that marks each section as seen. Recommended A.
   - Owner response: "a".
   - Final decision: (A). D1 changes from "one-time" to "plays again each time"; the timing is "linked to scrolling", not 500 ms. Spec Motion kinds and D1; DESIGN.md Motion.
7. **Round 1 review: the Tendly link**
   - Owner response: "line 30 the tendly link is just for the reference. you can follow it or refer it. - basically that was provided to take the idea. else everything is approved."
   - Final decision: the Tendly demo is a source of ideas, to follow or only refer to; not a level to match or a look to copy. DESIGN.md heading renamed "Dashboard and admin pages: idea reference"; `mockup-brief.md`, `PROGRESS.md` and spec AC-2 say the same. Round 1 approved on November 27th, 2026.
8. **Round 2 review: how much motion**
   - Owner response (November 28th, 2026): "usually when we open a site, we see the interactive contents on scrolling parallax etc. the moving content. My intent was to add such interativeness, obviously not too much and too shakky but to some extent I want to make interactive with these things. But for now, keep it as it. but record it in the docs as a milestone or slice. i think a separate milestone will be good on the last."
   - Final decision: round 2 stays as drafted and is approved (owner, November 28th, 2026: "yeah approved").
9. **Where the app motion is built**
   - Question: M2-12 updates only the mockups; should `M2-14-motion-on-built-screens` build the motion in the app now, or should it move to the M8 milestone? Moving it avoids doing the same components twice (calm motion now, richer motion in M8) and lets M8-01 choose how motion is built; the cost is a live site without the extra motion until M8. Recommended: move it, and let new screens add their motion while they are built.
   - Owner response (November 28th, 2026): "in round 3 mockups should be as per my requirement. and in a spearate web milestone that you added we update the next components at that time? will it save our time?", then "yeah go ahead, but nothing should be left un-recorded."
   - Final decision (decision 37): M2-12 is design docs and mockups only (round 3 included). M2-14 moves to M8 as `M8-02-motion-on-built-screens`; the later M8 slices shift by one (`M8-03` to `M8-07`). Screens built from M2-05 on add their motion in their own slice (DESIGN.md "Motion", `AGENTS.md`). Spec D6.
10. **Round 3: dashboard design**
   - Question: three dashboard designs in `m2-07`: (A) spotlight, a navy banner with the greeting and the New leads count; (B) split, the count and shortcuts beside the newest leads; (C) bento, a wide amber count tile beside shortcut tiles.
   - Owner response (November 28th, 2026): "I like the b for dashboard, but don' delete code of spotlight and bento."
   - Final decision: (B) split is the default; A and C stay in the code with their "Design" switch commented out (as the M2-08 options were kept). Spec D7.
11. **Round 3: 403 design**
   - Question: three 403 designs in `m2-08`, for staff and customers: (A) card; (B) guide, the message beside "Pages you can open" for the role; (C) bold, a navy panel with a large 403.
   - Owner response (November 28th, 2026): "for 403 i choose b, but don't delete code of card and bold comment out".
   - Final decision: (B) guide is the default; A and C stay in the code with their "Design" switch commented out. Spec D8.

Round 3 approved by the owner on November 28th, 2026 ("yes"). M2-12 is implemented. The richer scroll motion is a new web-only milestone after M7, `M8-interactive-experience` (decision 36), recorded in the milestones README, `AGENTS.md`, `PROGRESS.md` and the API `PROGRESS.md`.

## Facts found while drafting

- The Tendly reference `https://demo.codeandchill.store/tendly/home` answers 404; `/tendly/` works. The old link is in `docs/design/DESIGN.md`, `docs/PROGRESS.md` (twice) and `docs/reference/mockup-brief.md`.
- `m2-09` to `m2-12` already use the motion the spec writes down: `starting:` enter transitions at 150 ms (popovers, `ease-out`, from `scale-95`) and 300 ms (content fades), each with `motion-reduce:transition-none`.
- Native `<select>` elements remain in `m1-03`, `m1-06`, `m1-07`, `m1-08` and `m1-10`; the built app replaced them in M2-13.
