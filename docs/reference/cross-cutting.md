<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 8. Cross-cutting requirements

- **Responsive:** design mobile-first. Breakpoints follow Tailwind defaults. Admin tables become card lists on small screens.
- **Accessibility:** WCAG 2.1 AA as a target. All inputs have labels. Dialogs trap focus.
- **SEO:** only the public routes are indexable. `/admin`, `/account` and `/q/[token]` are `noindex`.
- **Error handling:** one place converts API errors to messages. 401 sends the user to login, 403 shows the 403 page.
- **Loading states:** skeletons for lists, spinners on buttons, optimistic updates only where safe.
- **Security:** no secrets in the browser; no price calculation trusted from the client; sanitize rich text before rendering.
- **Images:** upload limit (for example 5 MB), accept JPEG/PNG/WebP, resize in the browser or on the server.
- **Privacy:** customer phone numbers and emails appear only to staff and to that customer.
- **Money:** whole rupees; display with thousand separators.
- **Staff list filters** (owner, November 26th, 2026): wherever staff filter a list (leads, quotations, content, staff, trip runs, payments, expenses), each filter takes several values and either includes or excludes them, with a searchable dropdown; the API offers the same (API section 8). Exception (owner, December 10th, 2026; web M6-08 Q7 A): a trip run's expenses filter by one category, one method and a date range, and its payments have no filters, as the API offers. The leads inbox (M2-05) is the first.
- **Avatars** (owner, November 26th, 2026): wherever a person appears (menus, lists, assignees, notes, the profile), show their photo when the API gives one (the Google or Facebook picture), otherwise the first letters of their first and last names (for example "Muhammad Abid Khan" is "MK").
- **Time and dates:** show Pakistan time; send ISO UTC to the API; display dates as `May 12th, 2026` through `formatDate` only (section 13.4).
- **Styling:** no inline styles; no ternaries in `className` (use `aria-*` or `data-*` variants); avoid multiple inline ternaries (section 13.5).
- **Code structure:** components at most 200 lines; UI and logic in separate layers (sections 13.6 and 13.7).
- **Quality process:** spec first, strict TDD, npm only, git hooks on every commit (sections 13.1 to 13.3 and 14).
