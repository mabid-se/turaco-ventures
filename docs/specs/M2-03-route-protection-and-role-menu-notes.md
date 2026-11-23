# M2-03 notes: questions and the owner's answers

The spec keeps one line per decision; the full questions and answers are here.

## Questions (drafted November 24th, 2026)

- **Q1. Address on a 403.** Bilal (Operations) types `/admin/leads`. A: the address stays `/admin/leads` and the 403 shows there (status 403; needs Next.js's experimental `authInterrupts` switch). B: he is sent to `/403` (address changes, status 200). Recommendation: A, Back and refresh behave as expected and crawlers get a real 403.
- **Q2. Placeholder `/admin`.** Merging deploys, so staff will see `/admin` before M2-04. A: the shell with the title "Dashboard" and "Good morning, <name>". B: build M2-03 and M2-04 on one branch and merge together. Recommendation: A, it keeps the slices small.
- **Q3. Command palette (Ctrl K).** It is in layout A, but needs a new package (`cmdk`, shadcn Command) and has one to three items in M2. A: add it in M3 when the menu grows. B: build it now with `cmdk`. C: build now without a package. Recommendation: A.
- **Q4. Maestro flow.** A: one flow "signed out `/admin` opens `/login`" now; the role flows wait for the M2 thorough test (M2-01 Q7). B: no Maestro flow in this slice. Recommendation: A.

## Owner's answers (November 24th, 2026)

- Q1: "should be redirted to authorized page. Only authorized persons should see concerned pages." Read as B: the person is redirected to `/403`, which offers "Back to the dashboard" (staff) or "Go to the home page" (customers); the page they asked for never renders. Confirmed by the owner: "keep your suggestion show 403".
- Q2: "a".
- Q3: "if it necessary to add in later milestones then we should add it from here." Read as B: build the palette now with shadcn Command; the `cmdk` package is asked as Q5.
- Q4: "a".
- Q5 (asked after Q3): shadcn Command needs the package `cmdk` (MIT, small). A: approve it; B: a hand-built list with the same keys. Owner: "a". Final decision: A.

Spec approved by the owner on November 24th, 2026.
