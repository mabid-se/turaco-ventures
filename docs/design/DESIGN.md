# Turaco Ventures design system

Status: approved on October 24th, 2026 (spec `docs/specs/M0-07-design-system-and-landing-mockup.spec.md`)
Tokens: `docs/design/mockups/mockup.css`, mirrored into `src/app/globals.css` (M0-12, parity test `src/app/globals.test.ts`).
Live preview: `docs/design/mockups/index.html`. Proof screen: `docs/design/mockups/m1-01-landing.html`.
Updated: November 27th, 2026, spec `docs/specs/M2-12-premium-ux-direction.spec.md` round 1 (premium direction, motion rules, dropdown rule), approved by the owner on November 27th, 2026; the mockups follow it since rounds 2 and 3 (approved November 28th, 2026).

## Direction: "Basecamp", in the style of our ads

Customers arrive from our Facebook and Instagram ads, so the website continues their look:

- Dark mountain photography with a navy scrim, white headlines and **amber** prices.
- Bold serif headlines (Fraunces) and one italic accent word ("*Explore*").
- The facts people decide on, shown upfront like a field card: days, departure city, best season, price, "Every Thursday".
- A clear WhatsApp route on every screen.

Light mode is warm "sand paper" (friendly, family). Dark mode is "night in the valley" (the ad creatives). Both themes change only token values; markup stays the same.

### Premium, modern and enjoyable (owner, November 26th, 2026; decision 34)

Guests, customers and staff should enjoy every page, not only get through it. This holds for public, account and admin pages alike: admin swaps photos for data, never polish. Premium here means:

- **Calm space.** Generous padding, one idea per card, few lines. Group with space and soft surfaces, not boxes inside boxes.
- **Clear hierarchy.** One page title, one primary action, numbers and statuses readable at a glance.
- **Soft depth.** Cards rest on `--shadow-sm` and lift to `--shadow-md` on hover; overlays use `--shadow-lg` over a dimmed, blurred backdrop.
- **Quick feedback.** Every press, pick and save answers at once (pressed state, busy button, toast). Content arrives with a short fade, never a jump (see Motion).
- **Smart controls.** Searchable dropdowns, chips for filters, keyboard paths (Ctrl K palette, arrow keys in lists), helpful empty states.
- **Never** dense grey grids, the boxed "panel" admin look, tiny text, a dialog on top of a dialog, or animation for decoration.

### Dashboard and admin pages: idea reference (owner, November 25th, 2026; clarified November 27th, 2026)

https://demo.codeandchill.store/tendly/ is a source of ideas for clean, interactive, modern dashboard pages (`/admin`, later the customer dashboard). Follow it or only refer to it, as each screen needs; it is not a level to match or a look to copy. Basecamp tokens, fonts and the rules in this file always apply.

## Tone of voice

Friendly, trustworthy, family-oriented, adventurous. Short sentences, real facts, no hype.

| Do | Don't |
| --- | --- |
| "Departures every Thursday from Islamabad" | "Unforgettable once-in-a-lifetime magic!" |
| "We reply on WhatsApp or by phone" | "Our agents will revert shortly" |
| "PKR 16,500 per person" | "Rs.16500/-" or "16.5k" |
| "Price on request" when the API flag is off | Inventing a price |

## Palette

All values are `oklch()`. Hex is approximate, for reference only. Light primary is exactly the logo amber, light ring is exactly the logo ocean blue.

| Name | Token | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| Sand | `--background` | `oklch(0.975 0.012 85)` ≈ #faf6ee | `oklch(0.18 0.025 232)` ≈ #06131b | Page |
| Ink | `--foreground` | `oklch(0.24 0.045 232)` ≈ #032331 | `oklch(0.955 0.018 90)` ≈ #f5f0e3 | Text |
| Card | `--card`, `--popover` | `oklch(0.992 0.006 85)` | `oklch(0.22 0.03 232)` | Cards, menus, dialogs |
| Sun amber | `--primary` | `oklch(0.795 0.152 70)` = #f9a93a | `oklch(0.81 0.15 72)` | The one primary action, price tags, accents |
| On amber | `--primary-foreground` | ink | `oklch(0.2 0.035 232)` | Text on amber (never white) |
| Dune | `--secondary` | `oklch(0.935 0.02 85)` | `oklch(0.28 0.035 232)` | Secondary buttons, soft badges |
| Mist | `--muted`, `--muted-foreground` | `oklch(0.945 0.016 85)` / `oklch(0.48 0.03 232)` | `oklch(0.26 0.03 232)` / `oklch(0.75 0.025 232)` | Bands, helper text |
| Glacier | `--accent` | `oklch(0.93 0.03 225)` | `oklch(0.3 0.045 232)` | Hover backgrounds |
| Ocean | `--ring`, `--info` | `oklch(0.575 0.113 233)` = #1683b0 / `oklch(0.52 0.11 233)` | `oklch(0.7 0.11 230)` / `oklch(0.72 0.11 230)` | Focus ring, info badges |
| Navy night | `--inverse`, `--inverse-foreground`, `--inverse-muted` | `oklch(0.26 0.05 232)` | `oklch(0.13 0.02 232)` | Photo scrims, "How it works" band, footer |
| Lines | `--border` | `oklch(0.885 0.022 85)` | `oklch(0.32 0.03 232)` | Decorative dividers and card edges |
| Field edge | `--input` | `oklch(0.62 0.03 232)` | `oklch(0.52 0.03 232)` | Input and outline-button borders (3:1) |
| Scrollbar | `--scrollbar-thumb`, `--scrollbar-thumb-hover` | field edge, then Ocean | field edge, then Ocean | The scrollbar handle (3:1 on page, card and popover) and its hover or drag (spec M7-16) |
| Pine | `--success` | `oklch(0.52 0.12 155)` | `oklch(0.72 0.14 155)` | Savings, won, paid |
| Ember | `--warning` | `oklch(0.74 0.16 55)` | `oklch(0.78 0.15 60)` | Needs review, pending |
| Chilli | `--destructive` | `oklch(0.55 0.2 27)` | `oklch(0.68 0.19 25)` | Errors, lost, delete |
| WhatsApp | `--whatsapp` | `oklch(0.52 0.13 160)` | `oklch(0.6 0.13 160)` | WhatsApp buttons only |
| Cream tile | `--logo-tile` | `oklch(0.965 0.045 95)` | same | Fallback behind a logo file that has no dark variant (for example `Logo - Cup.png`) |
| Charts | `--chart-1..5` | amber, ocean, navy, pine, terracotta | brighter versions | Reports (M6) |
| Sidebar | `--sidebar-*` | sand sidebar, navy active item | navy sidebar, amber active item | Admin shell (M2) |

New tokens beyond shadcn: `success`, `warning`, `info`, `inverse`, `inverse-muted`, `whatsapp` (each with `-foreground`) and `logo-tile`. Add them to `@theme inline` in `globals.css` as `--color-<name>: var(--<name>)`.

### Contrast checks (WCAG 2.1 AA, computed from the oklch values)

| Pair | Light | Dark | Needs |
| --- | --- | --- | --- |
| foreground on background | 15.2 | 16.5 | 4.5 |
| foreground on card | 16.0 | 15.1 | 4.5 |
| muted-foreground on background / muted / card | 6.0 / 5.5 / 6.3 | 8.5 / 7.0 / 7.8 | 4.5 |
| primary-foreground on primary | 8.4 | 9.8 | 4.5 |
| secondary-foreground on secondary | 11.1 | 12.7 | 4.5 |
| accent-foreground on accent | 11.1 | 11.9 | 4.5 |
| destructive-foreground on destructive | 5.2 | 6.0 | 4.5 |
| destructive on card (error text) | 5.3 | 5.5 | 4.5 |
| success-foreground on success / success on card | 5.0 / 5.1 | 8.0 / 7.4 | 4.5 |
| warning-foreground on warning | 6.8 | 9.0 | 4.5 |
| info-foreground on info / info on card | 5.1 / 5.3 | 7.8 / 7.1 | 4.5 |
| inverse-foreground on inverse | 13.7 | 17.6 | 4.5 |
| inverse-muted on inverse | 7.8 | 9.1 | 4.5 |
| primary on inverse (amber text on navy) | 7.9 | 10.9 | 4.5 |
| whatsapp-foreground on whatsapp | 4.9 | 5.4 | 4.5 |
| input on background / card | 3.4 / 3.5 | 3.4 / 3.2 | 3 |
| ring on background / card | 4.0 / 4.2 | 7.2 / 6.6 | 3 |

`--border` is decorative (card edges, dividers) and is not used as the only boundary of a control. White text on amber fails (about 2:1), so amber always carries ink text.

## Logo

- Files: `docs/design/mockups/assets/logo/`. `Logo.png` and `Logo - Cup.png` are the owner's originals, unchanged. `logo-on-dark.png` is generated from `Logo.png`.
- **Light surfaces:** `Logo.png` as is.
- **Dark, navy and photo surfaces:** `logo-on-dark.png`, no tile. Rules of the variant: navy silhouettes, outlines and birds turn cream (`oklch(0.955 0.018 90)`, the dark-theme text colour); the white gaps between outline and sun or wave become transparent, so they read as cut-outs; the sun, the wave blue and the amber brush stay; the script "Turaco Ventures" and the tagline keep their navy because they sit on the amber brush (cream on amber fails contrast). A single-colour version was rejected: it turns the script into a blob.
- **Where:** footer (navy) and the header over the hero use the dark variant in both themes; the solid header uses `Logo.png` in light and the dark variant in dark (two `<img>` elements switched with `dark:` and the header's `data-scrolled` group variant; in the app, one `Logo` component with the same rule).
- **Header (small sizes):** the illustration is unreadable below about 80 px, so the header shows the logo plus the name "Turaco Ventures" set in Fraunces 600 and "Mountains are calling you" as an eyebrow.
- **Not on the web:** `Logo - Cup.png` (square with its own cream background and the number 0349 5358858, which is not one of the two current numbers). Use it for print and merchandise only after the number is checked.
- **Status:** the owner accepted `logo-on-dark.png` on October 24th, 2026 as good enough to move ahead. A later vector rebuild or full redesign (owner's choice) replaces both files under the same names and rules; the app's `Logo` component should take its paths from one place so the swap is a file change only.
- Allessa and Rotterland stay inside the logo artwork; they are not used as web fonts (readability and licence).

## Typography

Fonts are self-hosted `.woff2` (SIL Open Font Licence, licence files in `assets/fonts/`). The app loads the same families with `next/font/google` (Fraunces with axes `SOFT`, `WONK`, `opsz`; Barlow 400, 500, 600, 700).

- **Fraunces** (`--font-display`, Tailwind `font-heading`): headings, the italic accent word and big display prices. Always weight 600–700 (650 for headings), axes `SOFT 50`, `WONK 0` (set on `html`). Never for body text, forms or tables. In admin, page titles only.
- **Barlow** (`--font-body`, Tailwind `font-sans`): everything else, including buttons, labels, badges, table numbers (`tabular-nums`) and uppercase eyebrows.

| Role | Token / class | Size | Weight | Line height |
| --- | --- | --- | --- | --- |
| Display (hero) | `text-display` | clamp 44–80 px | Fraunces 700 | 1.02 |
| H1 | `text-h1` | clamp 36–56 px | Fraunces 650–700 | 1.08 |
| H2 (section) | `text-h2` | clamp 30–44 px | Fraunces 650 | 1.1 |
| H3 (card title) | `text-h3` | 20 px | Fraunces 650 | 1.25 |
| Accent word | `font-heading italic text-primary` | 30–36 px | Fraunces italic 500 | 1.1 |
| Body | `text-base` | 16 px | Barlow 400 | 1.6 |
| Lead | `text-lg` | 18 px | Barlow 400 | 1.6 |
| Small / meta | `text-sm` | 14 px | Barlow 400–600 | 1.5 |
| Eyebrow | `text-xs font-semibold uppercase tracking-eyebrow` | 12 px | Barlow 600 | 1.2 |
| Navigation | `text-sm font-semibold` | 14 px (the button text size) | Barlow 600 | inherited |
| Logo tagline | `text-xs font-semibold uppercase tracking-tagline` | 12 px, from 380 px wide (`xs:`) | Barlow 600 | inherited |

## Spacing and layout

- Tailwind's 4 px scale for everything inside components.
- `--space-gutter`: 16 px phone, 24 px from 640 px, 32 px from 1024 px (`ui-container`).
- `--container-max`: 72rem (1152 px) content width.
- `--space-section`: clamp 64–112 px vertical rhythm between sections (`ui-section`).
- `--header-height`: 72 px; anchors scroll below the fixed header.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024). Designed and checked at 375, 768 and 1280.
- **Large displays scale up, they do not stretch.** `--root-size` raises the root font size (the steps below). The scale was lowered in spec M8-08 (owner, December 22nd, 2026: on QHD the fonts and spaces looked too big). The layout is rem based, so type, spacing and cards grow together while line length stays readable; colour bands and photos stay full bleed. Media queries use the browser default size, so breakpoints do not move. Big photos need a large source through `srcset` (hero: 1920 and 2830 px). App: the same `html { font-size: var(--root-size) }` rule in `globals.css`, and `sizes`/`next/image` for photos.

  | Screen width | Root size | Container | Content width |
  | --- | --- | --- | --- |
  | up to 2199 px (laptops, FHD 1920) | 100% (16 px) | 72rem | about 1150 px |
  | 2200 to 2999 px (QHD 2560) | 112.5% (18 px) | 72rem | about 1300 px |
  | 3000 px and up (ultrawide 3440, 4K) | 125% (20 px) | 80rem | about 1600 px |

  A QHD monitor with Windows display scaling at 125% reports about 2048 px, so it keeps the FHD size.
- Never use `px` for layout sizes in screens (borders and hairlines excepted), or they will not scale.
- Grids: categories 2 columns on phones, 3 on desktop; trips 1 / 2 / 4; destinations a bento with one large tile.

### Layout tokens and named utilities (spec M0-13)

Font sizes stay on the even scale (12, 14, 16, 18, 20 px and up at the 16 px base); 11, 13, 15, 17 and 19 px are not used. Buttons, tables and navigation use 14 px (`text-sm`), large buttons 16 px.

Use default Tailwind utilities first (`aspect-4/3`, `aspect-video`, `min-h-152`, `grid-cols-2`). Where no default fits, these
come from `src/app/globals.css` (mirrored for the mockups in `mockup.js`); arbitrary values are not used. Names describe a size or a layout pattern, not the component that first used them; classes are written in Tailwind's canonical form (`aria-current:`, `has-checked:`).

| Class | Value | Used for |
| --- | --- | --- |
| `tracking-eyebrow` | 0.14em | Section eyebrows, footer headings |
| `tracking-tagline` | 0.16em | Logo tagline |
| `px-gutter`, `max-w-page` | `--space-gutter`, `--container-max` plus two gutters | Page container in the app: `mx-auto w-full max-w-page px-gutter` (the mockups' `ui-container`) |
| `py-section` | `--space-section` | Section padding in the app (the mockups' `ui-section`; spec M1-01) |
| `h-header`, `top-header-offset` | `--header-height`, plus 1.5rem | Header height; sticky side columns below the header |
| `max-h-viewport-sm`, `-md`, `-lg`, `-xl` | 62dvh, 68dvh, 90dvh, 92dvh | A viewport-height scale; today: photo viewer image (`sm`, `md` from 640 px), dialogs (`lg`), the admin search (`md`) and the trip run dialogs from 1024 px (`xl`) |
| `xs:` | 23.75rem (380 px) | Small-phone breakpoint (logo tagline) |
| `auto-rows-{n}` | grid rows of n on the spacing scale (`auto-rows-34` is 8.5rem, `-44` is 11rem, `-56` is 14rem) | Photo tile grids |
| `grid-cols-start-{n}` | a first column of n on the spacing scale, then the rest (`-11` is 2.75rem, `-18` is 4.5rem, `-60` is 15rem, `-80` is 20rem) | Itinerary layouts, filter bar |
| `grid-cols-end-{n}` | the rest, then a last column of n (`-80` is 20rem, `-88` is 22rem, `-96` is 24rem) | Detail pages, forms with a help column, hero with a card |
| `grid-cols-footer` | 1.4fr 1fr 1fr 1.2fr | Footer columns |
| `grid-cols-feature` | 1.1fr and 1fr | Photo and text side by side |
| `scrollbar-none` | `scrollbar-width: none` | Scrolling tab rows. Every other scrolling area gets the thin brand scrollbar from the base layer: a 6 px pill in a 10 px bar, no arrows, kept clear of rounded corners; Firefox gets the thin width and colours (spec M7-16) |
| `min-w-trigger` | at least the Radix popover trigger's width, at most the room available | A popover list at least as wide as its field (the searchable dropdown; spec M2-13) |
| `rich-text` | spacing between blocks, h2 `text-xl` and h3 `text-lg` semibold, disc and number lists, semibold underlined links in the text colour (amber text fails on sand, spec M7-01), amber-edged quote, rounded highlight, full-width rounded photos, tables in a bordered frame that scrolls sideways | Formatted text whose tags come from an editor, not JSX: the rich text editor and the saved descriptions on pages (spec M3-03, M7-15) |
| `bg-topo` | `public/patterns/topo.svg`, cover, centred | Contour lines on navy bands in the app (the mockups' `ui-topo`; spec M1-01). Only in `globals.css`: the mockups keep `ui-topo` with their relative path |
| `details-marker:` | `::-webkit-details-marker` | Hide the native disclosure marker |
| `scroll-reveal` | fades up from 1.5rem over the first half of entering the view, linked to scrolling (`animation-timeline: view()`); off with reduced motion or without browser support | Page sections (spec M2-12; mockups only until M8-02 adds it to `globals.css`) |
| `scroll-parallax` | moves down 30vh over the first 100vh of page scroll (`animation-timeline: scroll(root)`); only from 1024 px with a mouse, off with reduced motion | Hero photos (spec M2-12; mockups only until M8-02) |

## Radius

`--radius: 0.625rem` (10 px), with the shadcn scale (`rounded-md` 8 px for inputs, `rounded-xl` 14 px for cards, `rounded-2xl` 18 px for photo tiles). Buttons, badges and tabs are pills (`--radius-pill`), like the "Book Now" and "Departure every Thursday" pills in the ads.

## Shadows

Navy-tinted in light, black in dark: `--shadow-sm` (cards at rest), `--shadow-md` (photos, raised cards), `--shadow-lg` (hero card, mobile menu, floating WhatsApp button). No coloured glows.

## Imagery

- Real trip photos first; group photos are the strongest trust signal.
- Text on photos always sits on a navy scrim (`from-inverse` gradient); never bare white text on a bright photo.
- Placeholders live in `assets/images/web/` with stable names (`hero-hunza.jpg`, `dest-*.jpg`, `trip-*.jpg`, `group-*.jpg`). Final photos replace them file for file. Confirm the rights for any photo the company did not take.

## Icons

Lucide (shadcn's default set, `lucide-react` in the app), 2 px stroke, 16–24 px. Brand glyphs: WhatsApp (Simple Icons), Facebook and Instagram. No emoji as icons.

## Motion (spec M2-12; replaces "only functional motion")

Motion explains a change: something opens, arrives, grows, shrinks or answers a press. Nothing moves for decoration, and nothing loops except loading. Admin pages use the same kinds as public pages.

| Kind | Where | Timing | What moves | Classes (Tailwind defaults) |
| --- | --- | --- | --- | --- |
| Control feedback | Buttons, chips, rows, links on hover and press | 150 ms | Colour; a slight shrink while pressed | `transition duration-150 active:scale-98` |
| Popover open | Dropdowns, menus, date picker, filter chips | 150 ms, ease-out | Fades in and grows from 95 % | `origin-top transition duration-150 ease-out starting:scale-95 starting:opacity-0` |
| Overlay open | Dialogs, sheets, command palette, photo viewer | 300 ms, ease-out | Fades in and grows from 95 %; sheets slide in from their edge; the backdrop fades | `transition duration-300 ease-out starting:scale-95 starting:opacity-0` (sheets `starting:translate-y-full` or `starting:-translate-x-full`) |
| Grow and shrink | Sidebar rail expand, accordions, "More filters", panels that open in place | 300 ms, ease-out | The size grows and shrinks smoothly | `transition-all duration-300 ease-out`; a panel of unknown height uses a named utility added with the first mockup that needs it |
| Content swap | Preview states, filtered rows, tabs, loaded data replacing skeletons | 300 ms | Fades in | `transition-opacity duration-300 starting:opacity-0` |
| Scroll reveal | Page sections, each time they come into view | Linked to scrolling | Fades up a little | `scroll-reveal` on the section's container |
| Hero parallax | Photo heroes, from 1024 px with a mouse | Linked to scrolling | The photo moves slower than the page | `scroll-parallax` on the hero photo |
| Photo hover | Cards with photos | 500 ms | Gentle zoom | `transition-transform duration-500 group-hover:scale-105` (existing) |
| Loading | Skeletons, busy buttons | Loops while loading | Pulse, spinner | `ui-skeleton`, `animate-spin` (existing) |
| Hero slideshow | Landing hero | 7 s per photo | Cross-fade | Carousel row in Components (existing) |

Rules:

- **Only opacity and transform** (scale, translate), plus size for the grow and shrink kind. Never animate blur, the shadows of many elements, or the layout of a whole page.
- **Open with ease-out, close quicker.** Closing shrinks back to 95 % in 150 ms or is instant; nothing waits for an animation before it can be used.
- **Reduced motion** (`prefers-reduced-motion: reduce`): every element above also has `motion-reduce:transition-none` (or `motion-reduce:animate-none`), and the global rule in `mockup.css` and `globals.css` cuts every duration to almost zero. No autoplay, no scroll reveal, no parallax: the end state shows at once.
- **Weak phones first.** Scroll reveal and parallax use the browser's own scroll-linked CSS, never a scroll listener; a browser without it shows the page still. No parallax below 1024 px or with a touch screen.
- **Lists stay quick.** List and table rows never reveal on scroll; filtered rows only fade in (content swap).
- **Built with the screen.** New screens follow these rules when they are built (owner, November 28th, 2026; decision 37): every screen slice from M2-05 on adds its motion in the same slice. The screens built before (M1, M2-01 to M2-04, the M2-13 fields) get it in `M8-02-motion-on-built-screens`.
- **Hover only adds.** Anything that appears on hover (photo controls on a card) is always shown on touch screens and on keyboard focus.

### Scroll motion (spec M8-01, round 1)

Richer motion for the public pages, on top of the table above. It is tied to scrolling: it moves while the visitor scrolls and stops when they stop. Only the count-up plays once instead, when it comes into view. The aim (owner, November 28th, 2026): pages feel alive, "not too much and not shaky".

| Kind | Where | How it moves | Phones and touch screens |
| --- | --- | --- | --- |
| Layered hero | Photo heroes: landing, destination, trip | Two layers from one photo: the photo moves slower than the page (the existing hero parallax, at most 30vh over the hero); the text rises a little faster (at most 4rem) and fades out as the hero leaves | Still photo and text |
| Row ease-in | Card grids on public pages: audience tiles, trips, destinations, reviews | Each card fades up at most 2rem and grows from 96 % as it enters, linked to scrolling like the section fade-up, and is fully in place once the whole card is in view. Cards in one row enter together, so a grid arrives row by row, never card by card | Yes, at most 1rem |
| Count-up | Figures bands (travellers, trips run, years), only with real numbers | Counts from 0 to the final number once, in 1.2 s, ease-out, when half the figure is in view. The width is kept (`tabular-nums`), so nothing shifts | Yes |
| Photo depth | Photos in cards and photo tiles on public pages (audience tiles, trips, destinations, services) | The photo is enlarged to 118 % inside its frame and moves a little slower than the frame (at most 8 % of its height each way) while the frame crosses the screen. Frames use `overflow-clip`, not `overflow-hidden`, so the timeline follows the page | Still photo |
| Sticky story | At most one per page (landing "How it works", later destination and trip highlights) | The photo stays in place while three or four captions scroll past; it cross-fades (with a slight zoom) to the photo of the caption in view, and that caption is bright while the others dim | Photo and caption stacked, each pair with the row ease-in |

Rules:

- **Moves only while scrolling, or once.** Nothing loops, and nothing moves after the visitor stops scrolling, except a count-up finishing.
- **One at a time.** At most one of layered hero and sticky story is in view at once. Photo depth, ease-ins and count-ups may share the screen with it.
- **Short and soft.** Scroll-linked kinds use linear timing (the scroll sets the pace); one-shot kinds use ease-out. No bounce, overshoot, rotation, blur, or scaling above 105 % (a photo inside its frame may be enlarged so its edges never show).
- **Text stays steady.** Text never moves sideways; text in a layered hero only rises and fades as it leaves.
- **Nothing waits.** Content is complete and readable in its end state. Ease-ins start hidden only in a browser that runs them; a browser without scroll-linked CSS shows the page still and complete.
- **Phones get the lighter set:** row ease-in, count-up and the base fade-ups. Never parallax, photo depth or a sticky story below 1024 px or on a touch screen.
- **Reduced motion:** nothing moves. Each part shows its end state at once; figures show their final number.
- **Public pages only.** Account and admin pages keep the calmer set of M8-06 (count-up, charts that draw in, rows that slide in and out) and never get parallax, photo depth or a sticky story.
- **No library.** Scroll-linked CSS (`animation-timeline`), plus a few lines of script only for the count-up, the grid that rearranges on a filter (the browser's view transitions, M8-05) and, if CSS cannot, the sticky story's photo change. Script uses an in-view observer, never a scroll listener. Settled for all of M8 once the M8-01 proofs pass (spec M8-01 AC-9, AC-10).
- **Utilities** (mockup `mockup.js`, mirrored into `globals.css` when built): `scroll-hero-text`, `scroll-ease-in`, `scroll-photo-frame` (photo depth), the `scroll-story` set (`-stage`, `-pane`, `-pair`, `-inline`, `-focus`, `-name-n`, `-photo-n`), `view-transition-match`, and `data-count-up` for the count-up. Mockup: `m8-01-landing-motion.html` (options) and `m8-01-trips-filter-motion.html` (grid rearrange).
- **Speed budget.** No layout shift from motion (CLS below 0.1); smooth scrolling (60 frames a second) on a mid-range Android phone; the mobile Lighthouse score at most 5 points under the M7 baseline (`docs/specs/M7-02-performance-pass-notes.md`); motion adds at most about 2 KB of script per page. Checked in M8-07.

## Components (mockup class → shadcn/ui)

State is always expressed with `aria-*` or `data-*` attributes, never class swapping.

| Mockup | shadcn/ui | Variants and states |
| --- | --- | --- |
| `ui-button` | Button | `data-variant`: default, secondary, outline, ghost, link, plus new `inverse`, `outline-inverse`, `whatsapp`. `data-size`: sm, default (44 px), lg, icon. Pill radius. |
| `ui-input`, `ui-label` | Input, Label (FormField wrapper) | `aria-invalid="true"` turns the border and ring destructive; error text below with an icon. |
| Date Picker (mockups `m1-06`, `m1-07`, `m1-08`, `index.html`; spec M0-17) | Popover + Calendar (shadcn, on `react-day-picker` 10), shared `DateField` (built in spec M1-05; `src/app/_components/ui/calendar.tsx` and `popover.tsx` trimmed to the Tailwind rules) | A `ui-input`-shaped button with a calendar icon, named by its label: "Choose a date" (`data-empty="true"`, muted) or the date as "November 20th, 2026" (`formatCalendarDate`); `aria-expanded` while open. The popover (`bg-popover`, `rounded-xl`, `shadow-lg`) has the month heading with previous and next month buttons, a weekday row (Su to Sa) and 44 px day buttons: days before today `disabled`, today `aria-current="date"` (bold on `bg-accent`), the chosen day `aria-selected` on its cell (primary fill), days of the next month muted. A day or Escape closes it and focus returns to the button. Never a native `type="date"` input (STANDARDS 13.4) |
| Searchable dropdown (mockups `m2-10` status and assignee, `m2-12` country code and city; decision 34) | Popover + Command (shadcn, `cmdk`), shared `ComboboxField` (spec M2-13) | Every single-choice select on every screen, public, account and admin; a native `<select>` is never used. A `ui-input`-shaped button (`role="combobox"`, chevron; muted while empty, `data-empty`) opens a list at least as wide as the field (`min-w-trigger`, and at least 18rem). From 8 options a search box comes first ("Search" plus the label in lower case, 16 px text, "No matches"); shorter lists have none and move to an option by its first letter. Options are 44 px high, the chosen one has a check (`aria-checked`), groups have headings and hide when nothing in them matches. Arrows move, Enter picks, Escape closes and focus returns to the field. Disabled fields do not open |
| Filter chip with Include and Exclude (mockups `m2-09`, `m2-11`; decision 32) | Popover + Command (shadcn, `cmdk`) with several picks, shared component built in spec M2-05 | Every filter on a staff list. A pill chip per filter, dashed until set, then "Source: Website +1" or, when excluding, "Source: not Facebook". It opens the searchable list of the row above with an Include / Exclude toggle at the top (`aria-pressed`) and several options checked (`aria-multiselectable`, `aria-selected`). Below 1280 px it opens as a bottom sheet. "Clear filters" shows once a filter differs from the page's default |
| Phone field (mockups `m1-03`, `m1-06`, `m1-07`, `m1-08`, `m1-10`, `m2-12`) | Shared `PhoneField` (spec M1-02, M2-13, M3-09) | One box: the country code is the searchable dropdown, joined to the number with one border, one focus ring and one error for the whole box (`data-invalid`). The list (`PHONE_COUNTRIES` in `src/lib/phone-countries.ts`) has every country: Pakistan +92, UAE +971, Saudi Arabia +966, Qatar +974, Oman +968, UK +44, USA +1 and Canada +1 first, then A to Z ("Germany +49"), found by name or code. No "Other countries" and no second "Country code" box (spec M3-09). Mockups list the first eight and `mockup.js` adds the rest to each `[data-phone-countries]` list. `m2-12-profile.html` still draws the code and the number as two boxes; the app joins them (spec M2-13) |
| City field (mockups `m1-07`, `m1-08`; spec M1-06 Decision Q5) | Shared `CityField` (`ComboboxField` + `TextField`) | The one list of start and pickup cities (Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad, Multan, Quetta) and "Other city", which shows a required "Which city?" input below (up to 120 characters). Islamabad by default; a chosen trip's start city is matched, or typed under "Other city". Used by the quote page's "Starting from" and the transport dialog's "Pickup city" |
| `ui-card` | Card | Trip card, destination tile, category tile, stat card |
| `ui-badge` | Badge | default, secondary, outline, success, warning, info, destructive, inverse (StatusBadge maps statuses to these) |
| `ui-table` | Table (DataTable) | `data-align="end"` for money and counts, tabular figures; becomes a card list on phones in admin |
| `ui-tabs-list`, `ui-tabs-trigger` | Tabs / ToggleGroup | `aria-selected` (tabs) or `aria-pressed` (segmented control) |
| `ui-skeleton` | Skeleton | Loading states |
| `ui-alert` | Alert | `data-variant="destructive"` for errors. Form notices (check the marked fields, too many requests with a WhatsApp link) are a bordered destructive line at the top of the form (spec M0-17), built as the shared route component `FormAlert` (spec M1-06) |
| Toast (mockup `m1-10` failed state) | Sonner (`src/app/_components/ui/sonner.tsx`, spec M1-02) | Card colours and radius, bottom right, 6rem above the bottom so it clears the floating WhatsApp button; form failures use `toast.error` with a WhatsApp action |
| Step indicator (mockup `m1-08`, spec M1-06) | Route component `QuoteForm` (`ol` named "Steps") | Two steps, "1 What you need" and "2 Your details", in a header with a bottom border: 36 px (`size-9`) circles, the current step `aria-current="step"` on primary, a done step on `bg-success` with a check (the number hidden), a future step on `border-input` muted; the step name `text-sm` semibold. The polite live line "Step 1 of 2: what you need." / "Step 2 of 2: your details." is visually hidden, and the step footer repeats "Step 1 of 2" in muted text |
| Quote page form (`m1-08`, spec M1-06) | Route components `QuoteHeader`, `QuoteForm`, `TripNeedFields`, `ItemNeedFields`, `QuoteOutcome`, `QuoteHelp` | Navy band with breadcrumb and intro, then a two-column card and help column (`lg:grid-cols-end-80`). Step 1: the "What do you need?" radio cards, then the trip, hotel or vehicle fields; step 2: the contact details, honeypot, Turnstile and "Send request" / "No payment now". The thank-you, duplicate and sending answers replace the form in place, with the summary as a `dl` |
| Empty state block | EmptyState (shared) | Icon, title, one sentence, one action |
| Mobile menu | Sheet | `data-state="open|closed"`, Escape closes |
| Hero slideshow | Carousel (shadcn, Embla) with the `embla-carousel-fade` and `embla-carousel-autoplay` plugins (spec M1-01) | 4 photos, 7 s cross-fade, location caption, slide buttons (`aria-current`), pause button (`aria-pressed`), no autoplay with reduced motion. Only the first photo loads eagerly. A background video is a later option, once there is company drone footage (short, muted, poster image, desktop only) |
| Hotel card (mockups `m1-03`, `m1-06`) | Shared `HotelCard` on Carousel (shadcn, Embla, loop, no autoplay) (spec M1-03) | Photo carousel with previous and next (fade in on hover or focus with a fine pointer, always shown on touch), dots (`data-active`), "2 / 4" counter (`aria-live="polite"`), swipe; no controls with one photo; destination badge, "View all photos" (opens the photo viewer), up to three amenities, "From, per night" or "Price on request", "Get a quote" (a button that opens the quote dialog, spec M1-05). The photo carousel and viewer are the shared `ItemPhotos`, also used by the vehicle card. The same card on every page that lists hotels |
| Vehicle card (mockup `m1-07`) | Shared `VehicleCard` on `ItemPhotos` (spec M1-05) | The hotel card's frame with the type badge (car icon, "Car", "4x4", "Hiace", "Coaster", "Bus"), the description, "Up to <n> passengers", up to three features, "From, per day" or "Price on request", "Get a quote" |
| Quote dialog (mockups `m1-06`, `m1-07`) | Route component `quote-dialog/QuoteDialog` on Dialog (spec M1-05) | One per page. A card near the bottom of the screen on phones (`bottom-4`, `rounded-2xl`, its own scroll), centred from 640 px (`max-w-lg`), both `max-h-viewport-lg` (spec M9-06). Header with "Get a quote", the item summary (photo, name, address or "Hiace, up to 12 passengers", "From PKR 9,500 per night"), the form, and a footer with "No payment now" and "Send request" / "Sending…"; "Request sent" and "We already have this request" replace the form. Dialogs sit at `z-70` and popovers at `z-80`, above the site header (`z-60`). The room type starts with "Let us choose", then "<name> (<capacity> people)" |
| Photo viewer (`#viewer-slides`, `#photo-viewer` in `m1-03`) | Shared `PhotoViewer` on Dialog (shadcn, `src/app/_components/ui/dialog.tsx`, spec M1-03) | Full screen on navy 95 %, the photo (`max-h-viewport-sm`, `-md` from 640 px) with "2 / 7 · caption", previous and next buttons, arrow keys and swipe, thumbnails (`aria-current`), "Close photos" and Escape; focus returns to the tile or button that opened it |
| Photo gallery (mockups `m1-03`, `m1-05`) | Shared `PhotoGallery` (spec M1-03, M1-04, M1-11) | One large tile and three smaller from sm, "+N" on the last; with 1 to 3 photos the tiles stretch so the row has no gap (1: full width, 2: halves, 3: large left, two stacked right) |
| Region chips and sort (mockup `m1-02` filter card) | Button chips (`aria-pressed`) and the shared searchable dropdown (spec M1-03, M2-13, M1-11) | The card holds search and the region chips, side by side from lg; chips show "All" and each region with destinations, with the count. "Sort by" (Popularity, Price: low to high, Next departure) sits above the cards, on the right |
| Trips filter (mockup `m1-04` filter card) | Button chips (`aria-pressed`), a segmented control of buttons (`aria-pressed`, pill on `bg-muted`) and the shared searchable dropdown (spec M1-04, M2-13) | "Who is travelling": "All" and the six categories with counts (no counts when the API filters, from 100 trips), "Custom trip" as a link chip; "Dates": All, Fixed dates, Flexible dates; "Sort by": Next departure, Price: low to high (page only), Popularity. On phones the panel sits behind "Filters" (`aria-expanded`, a dot with "(active)" while a filter is set) |
| Infinite list (trips list, spec M1-04) | Route component `TripGrid`, hook `use-infinite-scroll` | 12 cards first, more when the end of the grid nears the viewport (IntersectionObserver) or with "Show more trips" (`aria-busy` while loading); "We could not load more trips" with "Try again"; the custom trip tile after the last card |
| Itinerary timeline (mockup `m1-05`) | Route component `TripItinerary` (spec M1-04) | A vertical line (`before:left-5.25`) through numbered primary circles, every day open; "Day 0, Thursday night" eyebrow, timed stops in a card (`grid-cols-start-18`, "7:00 AM"), meals, night and travel time with icons |
| Season strip (mockup `m1-03` planning card) | Route component `SeasonStrip` | Twelve months, `data-season` best (primary), possible (primary 45 %), closed (border); aria-hidden, the "Best time to go" sentence carries the meaning |
| Audience tile | Card (shared `PhotoTile`) | Photo, navy scrim, amber icon chip, title, one line; links to trips or the quote form. A `wide` variant spans two columns and adds a call to action (custom trip) |
| Service card | Card | Photo, icon chip, title, three facts, "View" (outline) and "Get a quote" (link) |
| `ui-container`, `ui-section` | Layout primitives in `components/shared` | Gutter and section rhythm |
| Header, footer, floating WhatsApp | Public layout (M0-04) | Header turns solid on scroll (`data-scrolled`) |
| Theme toggle | next-themes + Button | `aria-pressed`; mockups use `data-theme`, the app uses the `.dark` class |
| Price tag | MoneyText | Always `formatPKR()`; "Price on request" when the API flag is off |
| Admin form page (mockups `m3-02` to `m3-06`; spec M3-08, Q10 B) | Page with Card sections and Dialog | From 1280 px: each section shows a read summary with "Edit", which opens that section's form in a Dialog with its own Save (one API call per section). Below 1280 px (interim, until M8-09): a list of sections, one line each, that opens a section full screen (Sheet) with Back and Edit |
| At a glance panel (mockups `m3-02` to `m3-06`; AC-13) | Card, sticky | From 1280 px on the right, with the section links; below, a card above the sections that opens with a tap. Key facts and a "Ready for the website" checklist |
| List with item dialog (bank accounts, attractions, itinerary days, room types and rates) | List rows + Dialog | Short rows (thumbnail or icon, title, one line); the pencil and "Add" open a Dialog; move up and down, remove. Whole lists save with the section's Save; room types, rates and departures save one at a time |
| Photo list (mockups `m3-03` to `m3-06`; AC-6) | Shared image uploader (M3-01) | Drop or choose files, progress, caption, "Set as cover" (moves the photo first), move, remove; a tap on a thumbnail opens the M1 photo viewer |
| Text editor (AC-11) | Rich text field (package chosen at the M3-03 handoff) | Toolbar: bold, italic, bulleted and numbered list, link; a character count; saves Markdown |
| Season grid (mockup `m3-03`, Q11 F) | Radio group in a table | Three rows (best, possible, closed) by twelve months, one dot per month; the summary shows "May–Sep", one line and a slim colour bar |
| Room types and rates (mockup `m3-04`, Q12 C) | Collapsible rows | One row per room type ("Up to 2 guests · from PKR 9,500 a night · 2 rates") that opens to its rates; rates and room types change in Dialogs; the cost price only for the super admin |
| Account tabs (mockups `m5-01` to `m5-05`, `m2-12`; spec M5-10 Q3 A) | Links in a `nav` ("Your account"), route layout `account/_components` | Under the navy account band: Overview, My quotes, My trips, My bookings, My payments, My reviews, Profile as pills on a faint row; the current page `aria-current="page"` (cream pill, navy text). One row that scrolls sideways on phones, opened with the current tab in view. Customers only: staff see Profile without the tabs (the `/me` routes answer 403 to staff). The header account menu lists the same pages |
| Dialog margin (spec M9-06) | Dialog, AlertDialog | Every dialog keeps empty space around it: 16 px at the sides on phones, at least 24 px from 640 px (in the shared primitives), and about 16 px or more above and below (`max-h-viewport-lg` with its own scroll). A "bottom sheet on phones" is a card with that gap, all corners rounded. Only the photo and receipt viewers, the phone menus, side panels and full-screen form sections touch the edges; `src/app/dialog-margin.test.ts` lists them and fails for any other |
| Copying on public pages (spec M9-07) | `CopyGuard` in the public layout | Text cannot be selected, and photos and videos cannot be dragged or saved from the right-click menu (a photo that is a link keeps its menu). Phone numbers, emails and the address get `select-text`. Terms, Privacy, My account and shared quotations stay as they are (`COPYABLE_PAGES`) |
| Booking request dialog (mockups `m1-05`, `m1-06`, `m1-07`; spec M5-10 Q2 A) | Dialog (a bottom sheet on phones), like the quote dialog | "Request booking" (secondary) beside "Get a quote" for customers; signed out it links to sign in with `next`; staff do not see it. One step: start date (required, today or later), end date (optional), people (1 to 50), an optional note (up to 1,000 characters), and "We reply to <name> on <phone>" with a profile link. "Send request" / "Sending…"; "We got your request" and "You already have a pending request for this" replace the form; failed and too-many lines at the top |
| Request side sheet (mockup `m5-06`; spec M5-10 AC-8) | Sheet (right side; a bottom sheet on phones) | One record opened from a staff list without its own page; the URL keeps `?id=`. Header with the title, Close and a "Read only" badge for roles that cannot change it; the body scrolls; actions sit in a footer: the one amber action, then outline actions. A cancel or reject asks for the reason the customer sees in the footer itself (5 to 300 characters), with "Keep it". Saved shows a toast |
| Account matches card (mockup `m2-10`; spec M5-10 AC-9) | Card with a list, and an AlertDialog per link | Under Contact on a lead with no customer account: each match with initials, name, email, phone, "Joined", and "Matches on" badges (Phone, Email); "Link to this account" (outline) asks first and says there is no unlink. "No customer account has this phone or email yet" when none |
| Star rating (mockups `m5-07`, `m1-05`, `m5-08`, `m1-01`; spec M5-10 AC-10) | Shared `StarRating` (read only) and a RadioGroup for input | Read only: five filled stars, amber up to the rating and faint after it, one `role="img"` label ("4 out of 5 stars"). Input: five 44 px star buttons in a group "Your rating"; every star up to the pick fills, and a word follows (Poor, Fair, Good, Very good, Excellent). The admin sprite's `i-star` is an outline, so filled ratings there use `i-star-fill` |
| Review card (mockups `m5-07`, `m1-05`, `m1-01`; spec M5-10 AC-10, AC-11) | Card | Stars and "Travelled with us" (success badge, only when the API says so), the text as a quote, then the author: initials, "Ayesha K., Lahore" and "Travelled in October 2026" in public; in My reviews the trip title, a status badge (Pending warning, Published success, Rejected destructive with the reason in an alert) and Edit and Delete while pending or rejected |
| Review dialog (mockups `m5-07`, `m1-05`; spec M5-10 AC-10) | Dialog (a bottom sheet on phones), like the booking request dialog | "Write a review" or "Edit your review": trip (optional search pick of published trips; fixed on a trip page; locked on edit), stars, text (20 to 1,000 characters), travel month (optional), and "Shown as Amna S. from Lahore"; "Send review" / "Sending…", then "Thank you" with a link to My reviews. The API's 409, 404 and 429 lines show at the top of the form |
| Summary card (mockups `m6-02` Overview and Payments, `m6-04`; spec M6-08 AC-4, AC-10, AC-11) | Card | A label with an icon, a figure in `font-heading text-h3` with tabular figures (`formatPKR`), one muted line below; three or four in a row from `sm`, stacked on phones. Profit in `text-success`; a loss reads "Loss" with "- PKR 94,350" in `text-destructive`; a missing figure (no quotation) shows muted words, never 0; "Fully paid" with a check in `text-success`; when overpaid its muted line reads "PKR 5,000 above the expected total" (web M6-05 Q2 B). Every figure comes from the API |
| Quick-add chip (mockup `m6-03`; spec M6-08 AC-5) | Button chips (`aria-pressed`), a fixed web list | Pill chips (44 px) above the category on the add-expense form: Toll, Fuel, Breakfast; a tap fills the category and the note, which stay editable. Pressed: `bg-secondary`. No API list |
| Receipt viewer (mockups `m6-02`, `m6-03`; spec M6-08 AC-8) | Dialog, full screen | Opened from a row's receipt icon or a "View receipt" button; the photo loads only then, through a 5-minute link, never through `next/image` (spec M9-09): solid `bg-inverse`, a title ("Receipt: Fuel, PKR 5,400") with the time, method and who added it, the photo centred (`object-contain`, zoom in the app), the close button focused on open; Escape or close returns focus to the opener |
| Error pages (mockup `m7-01`; spec M7-04) | Route `not-found`, `error`, `global-error` files; the maintenance page | Public 404: the navy topo band of the built 404s (`MessageBand`) with "Error 404", Home (amber), "See our trips" and "Ask on WhatsApp" (outline-inverse), inside the site header and footer. Admin 404: the 403 card in the admin shell with "Back to dashboard". Something went wrong: a centered message on the page background with the logo only (no header, as it also covers `/admin`), Try again, Home, WhatsApp. Maintenance: full-screen photo under the navy scrim, logo not linked, WhatsApp and "Call or WhatsApp" |
| Gallery card and file sheet (mockup `m9-04`; spec M9-04) | Button card in a grid (2, 3, 4, 5 columns) and a Sheet (right side; a bottom sheet on phones) | 4:3 photo, caption or a muted "No caption", "Used on 2 pages" or "Not used", "Video" and "Hidden" badges on the photo; a video without a first frame is a navy tile with a film icon. In the sheet, the question before "Remove for good" replaces the footer |
| Gallery picker (mockup `m9-04`; spec M9-04) | Dialog content with a Back arrow | Takes the place of the open dialog's content, never a dialog on a dialog. Search, square photos as checkboxes (one photo: radio buttons), a picked photo has a ring and an amber check, "Already added" is faded; the footer says "2 chosen. Room for 14 more." beside "Add 2 photos" |
| Toggle switch | Switch | `role="switch"` checkbox; the checked track uses `--inverse` |

## Do and don't

- **Do** use one amber primary action per screen ("Request a quote"); the other actions are outline, ghost or WhatsApp.
- **Do** keep amber text off light backgrounds (it fails contrast). Amber text is fine on navy.
- **Do** right-align PKR in tables and write dates like "October 29th, 2026".
- **Do** put text on photos only over the navy scrim.
- **Don't** hard-code colours in screens; use tokens.
- **Don't** use Fraunces below 18 px or for paragraphs.
- **Don't** put `Logo.png` on navy or photos; use `logo-on-dark.png`.
- **Don't** add gradients beyond photo scrims, or motion with no change behind it (see Motion).
