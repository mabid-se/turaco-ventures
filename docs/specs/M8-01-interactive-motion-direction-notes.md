# M8-01 Interactive motion direction: notes

## Questions and answers (December 22nd, 2026)

- Q1 A motion library? (example: option C's sticky photo works with CSS in Chrome, Edge and Safari; a library makes it
  the same in every browser.)
  - A: no library, CSS scroll-linked motion plus tiny scripts. B: Motion (motion.dev), about 20 to 30 KB. C: GSAP with
    ScrollTrigger, about 40 KB. Recommended A, "a later slice can ask again".
  - Owner: "1 which later slice will tell, can we do that slice in one go?"
  - Answer given: the slices that could need a library are M8-03 and M8-04 (the sticky photo with changing captions)
    and M8-05 (the trip grid that rearranges when a filter changes). The rest (reveals, count-up, row ease-in, the
    sideways strip, charts that draw in, rows that slide in and out) is plain CSS. So M8-01 proves both hard effects
    in its mockups (option C and a filter proof page) and settles the question for all of M8 at once.
  - Decision: A, settled in this slice (spec AC-9, AC-10).
- Q2 The layered hero (example: sky, mountains and text moving at three speeds).
  - A: two layers from today's photo. B: a new photo cut into layers. Recommended A.
  - Owner: "2 same a 1", read as: the same choice as question 1, A.
  - Decision: A.

## Round 1 review (December 22nd, 2026)

- DESIGN.md "Scroll motion" drafted; one question in the reply: the landing has no figures band, and the owner wanted
  figures only with real numbers. A: a band with sample numbers, marked "Sample numbers"; B: the owner's real numbers.
- Owner: "keep suggestions go ahead": round 1 approved, A (sample numbers: 2,400+ travellers since 2018, 180 group
  trips, 8 years, 25 destinations); real numbers come with M8-03.

## Round 2 build notes (December 22nd, 2026)

- Row ease-in is linked to scrolling like the M2-12 fade-up (a "play once" ease-in needs script); DESIGN.md now says
  only the count-up plays once.
- The switch has a fourth choice, "Today" (the M2-12 base), to compare against; `?motion=base|a|b|c` presets it.
- In options A to C the grid sections fade up only their heading, and the cards ease in, so nothing moves twice.
- Hero text stays fully visible for the first half of its range, then fades (first try faded too early to read).
- Strip on phones: snapping keeps the page gutter. Filter page: only the cards take part in the view transition
  (`html { view-transition-name: none }`), so the header and chips never cross-fade.
- Not checked: Safari and Firefox (no Mac or Firefox here). Expected: Firefox shows the page still (no scroll-linked
  CSS); Safari 26 runs scroll-linked CSS, but `timeline-scope` (story) and `match-element` (filter) need a check.

## Round 2 review (owner, December 22nd, 2026)

- Owner: "I can't observe any difference all 3 motion options in m8-01-landing page. A & B are same. C is just showing
  timeline (on scrolling) on how it works. horizontal scroll (on mouse scroll) is not too good."
- Why: the effects finished at the bottom edge of the screen (ease-in ended at 60 % entered), the hero text change is
  small, and B's differences (figures, strip) were in two places only.
- Changes (round 2b, the same day):
  - Sideways strip removed; destinations stay the bento grid in every option.
  - A: cards rise 2rem and grow from 96 %, finishing once the whole card is in view.
  - B: photo depth on every photo card (enlarged 118 %, at most 8 % travel); frames use `overflow-clip` with
    `min-h-0`, because `overflow-hidden` makes the card a scroll area and the photo would not move.
  - C: the step in view lights up (others at 35 %), photos zoom slightly as they fade in.
  - A "Watch:" line above the switch says what moves in the chosen option.
