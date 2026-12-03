# M3-09 Phone field with all countries: notes

Spec: `docs/specs/M3-09-phone-field-all-countries.spec.md`.

## Owner's question (December 4th, 2026)

- Q1 (first asked as "write the list ourselves or a package"): "can't we use any free api for it. - it will help
  whenever a new code is added or deleted."
- Reply: country calling codes change rarely (recent ones: South Sudan +211 in 2011, Kosovo +383 in 2017). A free API
  called from the visitor's browser makes every phone box depend on a third-party site and sends it each visitor's
  request; reading it at build time makes our builds depend on it. A maintained package gets the same updates through
  a version bump with neither risk. Q1 was asked again with A (`libphonenumber-js`, MIT, 1.13.18), B (free API at run
  time) and C (free API at build time).

## Answer (December 4th, 2026)

- Owner: "M3-09 Q1 keep suggestion": A, `libphonenumber-js` for the codes and the browser's built-in country names.
