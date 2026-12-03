# M3-02 Vendors panel: notes

Spec: `docs/specs/M3-02-vendors-panel.spec.md`. Mockups: `m3-01-vendors-list.html`, `m3-02-vendor-form.html` (M3-08 round 1).

## Drafting (December 3rd, 2026)

- API M3-09 (`TVN-001` codes, Type and City filters with several values and include or exclude) is merged to the API's
  `main` in PR #68. The web's `openapi/openapi.json` is older: `listVendors` has no `typeMode` or `cityMode` yet, and the
  M4 quotation routes are new too. The build starts with `npm run generate:type` from the API's `main`.
- The vendor page is the first admin form page (M3-08 Q10 B: section summaries, "Edit" in a dialog; interim layout 2
  below 1280 px). Its parts are built shared so M3-03 to M3-06 reuse them.
- Roles: every staff role reads vendors (API M3-01 AC-9, decision 29); super admin and operations change them. Bank
  accounts have their own rule (API M3-01b, decision 30), so they move to M3-02b with the links.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | One slice or two (Details, links, bank accounts would be about 18 criteria) | A Details now, links and bank accounts in M3-02b; B one spec | A | A |
| Q2 | City filter: the mockup lists 8 cities, the API has no city list (API M3-09 Q1 C) | A 8 common cities plus the typed text; B typed text only | A | A |

Owner's words (December 3rd, 2026): "keep suggestions".
