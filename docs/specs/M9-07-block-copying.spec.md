# M9-07 Discourage copying of text and photos

Status: implemented
Approved: January 1st, 2027 (owner, in chat)
Repo: web
Related spec: none (no API change)
Drafted: January 1st, 2027, from `docs/milestones/M9-owner-requests.md` (M9-07)

## Goal

Visitors of the public website cannot easily select its text, or drag and save its photos and videos.

## Non-goals

- A real lock: screenshots, browser tools and switching off scripts still work. This only discourages copying.
- The admin area, and the sign-in and register pages: no change.
- Blocking keys such as Ctrl+C or Ctrl+P, or the right-click menu on the whole page.

## Acceptance criteria

- AC-1 Given a public page, when a visitor drags over text, double-clicks it or presses Ctrl+A, then no text is selected, except AC-2.
- AC-2 Given a phone number, an email address, the office address, the Terms and Privacy pages, or any page of My account or a shared quotation, then its text can be selected and copied.
- AC-3 Given a form on a public page, then typing, selecting, copying and pasting in its fields work as today.
- AC-4 Given a photo or video on a public page, when a visitor drags it, then nothing is dragged. Swiping photos still works.
- AC-5 Given a photo or video, when a visitor right-clicks it or presses long on a phone, then no menu to save it opens.
  A photo that is a link keeps the menu, so "Open in new tab" works.
- AC-6 Given the photo viewer and the quote, booking and review dialogs on a public page, then AC-1 to AC-5 hold there too.
- AC-7 Given a visitor goes from a public page to the admin area, My account or a quotation, then selecting works there.
- AC-8 Given a screen reader or the keyboard, then every text, link and button is read and reached as before.

## Affected modules

- `src/app/(public)`: the shared frame, its dialogs, and the places that stay selectable.
- `src/app/_components/layout`: the footer's contact details. `src/app/globals.css` only if a shared style is needed.
- `docs/design/DESIGN.md`: the rule, so new public pages follow it.
- `docs/reference/full-test-flow.md` (both repos): one step.

## API contract

Not applicable: only the look and behavior of pages change.

## Data and transaction behavior

Not applicable: no data is read or saved differently.

## Authorization behavior

Not applicable: the same for every visitor. Staff who look at the public website are treated as visitors.

## Error behavior

Not applicable: nothing can fail. Without scripts, only the blocking of menus and dragging stops working.

## Observability behavior

Not applicable: no events or logs.

## Assumptions

- Search engines read the pages as before.
- No video is on the public website today; the rule covers one added later.
- Visitors can no longer select a word to translate it. Translating the whole page still works.

## Decisions

Owner, January 1st, 2027:

- Q1 A: the office address, the Terms and Privacy pages and all of My account also stay copyable.
- Q2 B: photos that are links keep the right-click menu.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2, AC-6 | component | the public layout's, footer's and dialogs' tests | blocked frame, selectable places |
| AC-4, AC-5 | component | the public layout's test | drag and menu stopped on photos and videos only |
| AC-3, AC-7 | component | the public layout's and My account's tests | fields and areas left alone |
| AC-1 to AC-7 | browser | 375 and 1280 px | real dragging, double-click, Ctrl+A and right-click |
| AC-8 | browser | home, a trip and the contact page | read by role and name, reached with Tab, as before |
