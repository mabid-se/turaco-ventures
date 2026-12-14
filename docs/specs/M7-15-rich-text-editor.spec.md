# M7-15 Rich text editor

Status: approved
Approved: December 15th, 2026 (owner, in chat: "approved").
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
- Mockup `m7-15-rich-text-editor.html` (Q1 A, needs review); after approval the toolbars in `m3-03`, `m3-05`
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

## New packages (need the owner's OK)

- Add (all MIT, Tiptap 3): `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`,
  `@tiptap/extension-text-style`, `@tiptap/extension-highlight`, `@tiptap/extension-table`, `@tiptap/extension-image`.
- Remove: `@mdxeditor/editor`, `react-markdown` (no longer used).

## Decisions (owner, December 15th, 2026)

- Q1 A: one mockup round (toolbar, color list, a table, the public text) before the build; the owner approved
  the spec without picking, so the recommended answer was taken.

## Test evidence

Plan:

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-10 | component | `shared/form/RichTextField.test.tsx` | every tool named, keyboard, pressed state |
| AC-2 | component | `destinations/[id]/_components/DestinationDetail.test.tsx` | Heading picked inside the Edit dialog |
| AC-3, AC-4 | component | `RichTextField.test.tsx` | brand colors only; table insert and edit |
| AC-5 | component (MSW) | `RichTextField.test.tsx` | photo upload, alt text, error |
| AC-6, AC-7 | component | `RichTextField.test.tsx` | paste keeps structure; counter counts text |
| AC-8, AC-9 | component | `shared/RichText.test.tsx` | headings, table, photo, link, old text |
