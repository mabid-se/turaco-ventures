# M0-02 format helpers - question and answer notes
Date: October 22nd, 2026
Related spec: `docs/specs/M0-02-format-helpers.spec.md`

## Q&A decisions

1. **Slugify behavior**
   - Owner response: "still not got it, go with your recommendation"
   - Final decision (recommended):
     - lowercase output
     - trim outer whitespace
     - convert inner spaces/separators to `-`
     - remove punctuation/symbols
     - collapse repeated hyphens
     - trim leading/trailing hyphens
     - normalize Latin diacritics (`é` -> `e`, `ü` -> `u`)
     - remove remaining non-ASCII characters

2. **Decimal handling in `formatPKR`**
   - Owner response: "go with your recommendation"
   - Final decision (recommended): accept decimal inputs and **round to nearest whole rupee**.

3. **Negative PKR display format**
   - Owner response: "- PKR 1,500"
   - Final decision: negative values are displayed as `- PKR 1,500`.

## Scope note from owner

- Negative values are primarily needed for the profit calculation area (total expenditures, total cost and profit).
