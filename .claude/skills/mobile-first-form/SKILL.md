---
name: mobile-first-form
description: Build forms that work well on a phone on weak networks (quote request, expense entry). Use for M1 and M6.
---

# Mobile-first form

## When to use

Public quote request form and the on-trip expense entry form.

## Steps (tests first)

1. Design at 375px first. One column, labels above fields, 44px minimum tap targets.
2. Use the right input types: tel for phone, numeric inputMode for money, email for email. Autocomplete attributes where they apply.
3. react-hook-form + zod. Inline errors under fields and one toast on success or failure.
4. Prevent double submit. Keep what the user typed after a failed submit.
5. Weak network: show a clear failure message with a Retry button; for expense entry keep a draft in memory and let the user retry without retyping.
6. Receipt photo is optional and uses camera capture (skill image-upload).

## Do not

- Rely on hover or tiny controls.
- Block the form on slow image uploads (upload in the background where the spec allows).

## Checklist before finishing

- Works at 375px, labels present, focus order sensible
- Error, retry and success paths tested
