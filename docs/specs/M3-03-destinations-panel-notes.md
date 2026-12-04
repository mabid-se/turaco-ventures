# M3-03 Destinations panel: notes

Spec: `docs/specs/M3-03-destinations-panel.spec.md`. Mockups: `m3-07-content-list.html`, `m3-03-destination-form.html`.

## Owner's answers (December 4th, 2026)

- Q1: "the text editor should have options for headings, bold itac, links, lists etc. - you can use the best package, I
  think mdxeditor will be good as I have used it earlier." Recorded as C, MDXEditor, with headings added to the toolbar
  the mockup shows (Bold, Italic, Bulleted list, Numbered list, Link). `react-markdown` shows the Markdown on public
  pages (part of the recommended A; MDXEditor is too large to load on public pages only to show text).
- Q2: "keep suggestion" (A, Leaflet with OpenStreetMap tiles).
- Q3: "keep suggestion" (A, public pages refresh every minute).

## Licence check (December 4th, 2026, `npm view`)

| Package | Version | Licence |
| --- | --- | --- |
| `@mdxeditor/editor` | 4.5.0 | MIT |
| `react-markdown` | 10.1.0 | MIT |
| `leaflet` | 1.9.4 | BSD-2-Clause |
| `@types/leaflet` (dev) | 1.9.23 | MIT |
| `react-leaflet` | 5.0.0 | Hippocratic-2.1 (asked as Q4) |

## Q4 (December 4th, 2026)

- Owner: "M3-03 Q4 keep suggestion": A, `leaflet` alone with our own small map component; `react-leaflet` is not added.
