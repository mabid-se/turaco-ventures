# M7-15 Rich text editor

Status: implemented
Approved: December 15th, 2026 (owner, in chat: "approved").
Implemented: December 18th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: API `M7-11-rich-text-html` (built first); M3-03-destinations-panel (replaces AC-7's editor)
Drafted: December 15th, 2026. Owner's report: Heading and Subheading cannot be picked in edit mode, and the editor
needs more options. Owner's choices the same day: every tool below; "the best one and free that gives more options".

## Goal

Staff write descriptions with a fuller editor: headings, alignment, colors, tables and photos in the text. Visitors
see the same formatting on the public pages.

## Non-goals

- Short plain-text fields (summary, travel tips, highlights): unchanged.
- Any color outside the brand list: the design rules allow only design tokens.
- Fonts and font sizes: the page's own type scale stays.

## Acceptance criteria

- AC-1 Given the four fields (destination, trip and vehicle Description, itinerary day Details), then the toolbar
  has: undo, redo, text style (Paragraph, Heading, Subheading), bold, italic, underline, strikethrough, text color,
  highlight, align left, center, right, justify, bullet list, numbered list, quote, divider, link, table, photo.
- AC-2 Given the editor inside an Edit dialog (for example destination Details), when staff pick Heading from the
  text style menu, then the line becomes a heading. (Today's bug: the menu opens behind the dialog.)
- AC-3 Given text color or highlight, then staff pick by name: text Default, Ocean, Pine, Chilli or Muted; highlight
  None, Amber, Pine, Ocean or Glacier (API M7-11 list; colors too faint on a card are left out). No free picker.
- AC-4 Given the table tool, then staff insert a 3 by 3 table with a header row, and add or remove rows and columns
  and delete the table.
- AC-5 Given the photo tool, then staff pick a JPEG, PNG or WebP up to 5 MB; it uploads with progress, asks for a
  short description (alt text), and sits where the cursor was. Upload errors use the M3-01 messages.
- AC-6 Given text pasted from Word or Google Docs, then headings, bold, italic, lists, links and tables stay; fonts,
  sizes and other colors are dropped.
- AC-7 Given the counter, then it counts readable characters against the field's text limit (API M7-11 table).
- AC-8 Given a public destination or trip page, the account trip plan, or the admin detail pages, then the saved
  text shows with its formatting; tables scroll sideways on a phone; photos are full width, rounded and lazy loaded;
  links open in a new tab; colors stay readable in dark mode.
- AC-9 Given a description saved before this slice (converted by API M7-11), then it looks the same as before.
- AC-10 Given the toolbar, then every button has a name and tooltip, works by keyboard, and shows its state
  (pressed for bold when the cursor is in bold text); the usual shortcuts work (Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+Z).

## Affected modules

- `src/app/_components/shared/form/` (the editor field) and `src/app/_components/shared/` (the text view).
- The four forms using it: destination, trip, vehicle fields and the itinerary day dialog.
- Public: destination about, trip overview and itinerary, account trip plan; admin detail "facts" views.
- Mockup `m7-15-rich-text-editor.html` (Q1 A, approved December 17th, 2026); the toolbars in `m3-03`, `m3-05`
  and `m3-06` take its look.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| create, update destination, trip, vehicle; `replaceTripDays` | the field as HTML | cleaned HTML; 400 messages |
| `presignUpload` | purpose = the item's kind, file type, size | upload address, photo address |
| public and admin detail routes | | the field as cleaned HTML |

## Data and transaction behavior

- The field holds HTML. The text is shown as the API returns it, after the API's cleaning (API M7-11).
- Public pages show the text from the server, with no editor code: page size does not grow (M7-12 limit).
- The editor loads only in admin forms, when the field opens.
- Release with API M7-11, then run `npm run db:convert-rich-text` once on each database.

## Authorization behavior

No change: only `content-editing` roles see the forms; the API checks every save and cleans every value.

## Error behavior

- API 400 messages show under the field. Upload errors as AC-5. Removed markup is silent.

## Observability behavior

No new events; no text content in logs or Sentry.

## New packages (owner's OK, December 17th, 2026)

- Add (all MIT, Tiptap 3): `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`,
  `@tiptap/extension-text-style`, `@tiptap/extension-highlight`, `@tiptap/extension-table`, `@tiptap/extension-image`.
- Remove: `@mdxeditor/editor`, `react-markdown` (no longer used).

## Decisions (owner, December 15th, 2026)

- Q1 A: one mockup round (toolbar, color list, a table, the public text) before the build; the owner approved
  the spec without picking, so the recommended answer was taken.
- December 17th, 2026 (owner, in chat): the mockup is approved ("approved") and Tiptap 3 is OK ("ok").

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-10 | component | `admin/_components/RichTextField/index.test.tsx` | every tool named with a tooltip; Bold pressed; Ctrl+I; alignment class |
| AC-2 | component | `RichTextField/index.test.tsx` | Heading picked from Text style inside a dialog |
| AC-3 | component | `RichTextField/index.test.tsx` | brand colors and highlights by name; the API's classes saved |
| AC-4 | component | `RichTextField/index.test.tsx` | 3 by 3 table with header row; add row; delete table; tools off outside a table |
| AC-5 | component (MSW) | `RichTextField/index.test.tsx` | upload, description, photo placed; wrong type refused; 11th photo refused |
| AC-6 | component | `RichTextField/index.test.tsx` | paste keeps heading, bold, list, table; drops fonts, sizes, colors |
| AC-7 | unit, component | `lib/rich-text.test.ts`, `RichTextField/index.test.tsx` | readable count; the four form rules count text, not tags |
| AC-8, AC-9 | unit, component | `lib/rich-text.test.ts`, `shared/RichText.test.tsx` | formatting, table frame, lazy photos, new-tab links, old plain text |

Red (December 18th, 2026): `rich-text.test.ts`, `RichText.test.tsx` and `RichTextField/index.test.tsx` failed to
load (no modules); the form-rule test failed on markup counted as text; the vehicle card test showed raw tags.

Green (December 18th, 2026): full run 399 test files, 2,912 tests passed; lint, typecheck and format check clean;
the build passes and every public page stays under the 1,150 KB limit (`check:bundles`).

## Build changes (for the owner to confirm)

- The editor lives in `src/app/admin/_components/RichTextField/`, not `shared/form/`: it uploads photos through the
  API, which shared components may not do. The page view is `shared/RichText.tsx`.
- Only five Tiptap packages: colors, highlights and alignment are small extensions that write the API's class names
  (Tiptap's own ones write inline styles, which the API removes). Text style, text align and highlight packages unused.
- Headings keep the editor's levels (h2, h3) on the pages, as the approved mockup shows.
- The public vehicle card shows the description as plain text (it would otherwise show tags).
- Before the conversion runs, an old plain-text value shows as paragraphs (Markdown signs stay visible until then).
- One photo uploads at a time, so each keeps its own description.
- Found in testing: the "Describe this photo" step closed when focus came back from the file picker; it now stays
  open until Add photo, Cancel or Escape.

## Fix: menus behind the dialog (December 18th, 2026)

- Found by the owner after the merge: inside Edit details, the Text style, Text color, Highlight and Table menus
  opened behind the dialog, so AC-2 still failed in the browser. jsdom has no stacking, so the first test passed.
- Cause: menus sat at z-50 and dialogs at z-70. Menus now sit at z-80, like the Popover, in the shared
  `ui/dropdown-menu.tsx`, so every menu opened inside a dialog shows in front of it.
- Test: `RichTextField/index.test.tsx` opens each of the four menus inside a dialog and checks it stacks above
  (red: 50 not above 70; green after the change).
