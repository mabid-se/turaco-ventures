---
name: date-money-format
description: Show dates and money correctly with formatDate, formatCalendarDate and formatPKR. Use whenever a date, time, price or total appears in the UI or in a test.
---

# Dates and money

## When to use

Any date, time, price or total.

## Rules

- Dates: only through `formatDate(isoInstant)` in src/lib/format. Output `May 12th, 2026`, in Asia/Karachi (date-fns v4 + @date-fns/tz, format `MMMM do, yyyy`).
- Date-only values (such as a departure date 2026-05-12): `formatCalendarDate`, which never shifts with the timezone.
- Time `3:30 PM`; date and time `May 12th, 2026, 3:30 PM`; range `May 12th, 2026 - May 17th, 2026` (assumptions until the owner confirms).
- Never call toLocaleDateString or format dates inline. Native `<input type="date">` shows the browser's format, so use the shadcn Calendar in a Popover and display the chosen value through formatDate.
- Money: `formatPKR(12500)` returns `PKR 12,500`. Whole rupees. In JSX use `<MoneyText value={...} />`.
- Invalid input returns a safe fallback, never "Invalid Date" or NaN.

## Required tests (write first)

Ordinals 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 22nd, 23rd, 31st; a UTC timestamp near midnight that falls on the next day in Pakistan; a date-only value that does not shift; an invalid value; formatPKR with 0 and a large number.

## Checklist before finishing

- No inline date or money formatting anywhere in the diff
- Tests above exist and pass
