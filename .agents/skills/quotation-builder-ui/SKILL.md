---
name: quotation-builder-ui
description: Build the quotation form (hotel, vehicle and extra lines, discount, preview). Use for M4. Totals always come from the API.
---

# Quotation builder UI

## When to use

Creating or editing a quotation in the admin panel.

## Steps (tests first)

1. Lines are a field array in react-hook-form with a zod schema: hotel (room type, rooms, nights), vehicle (days, vehicles), extra (description, quantity, unit price).
2. After any change (debounced) call the API preview endpoint and show the returned line totals, subtotal, discount and total. The browser never calculates them.
3. Allow a unit price override per line (applies to this quotation only) and a whole-rupee discount.
4. Show the status badge and the actions: save, share link, PDF, WhatsApp text, mark accepted or rejected.
5. Disable submit while saving (double-submit protection) and map API field errors to fields.

## Do not

- Compute subtotal or total in the browser, even for display.
- Format money anywhere except MoneyText / formatPKR.
- Put the form and its logic in one file; follow ui-logic-split.

## Checklist before finishing

- Preview call tested with MSW, including an error response
- Worked example from the requirements (total PKR 250,000) is shown as returned by the mocked API
