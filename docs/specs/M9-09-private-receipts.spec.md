# M9-09 Private receipt photos, and no direct calls to the API

Status: implemented
Approved: January 1st, 2027 (owner, in chat)
Repo: web
Related spec: API `M9-09-private-receipts` (on `main`); changes web `M6-03`, `M6-04` and `M6-04b`
Drafted: January 1st, 2027, from `docs/milestones/M9-owner-requests.md` (M9-09, web part)

## Goal

Staff open receipt photos through a link that works for 5 minutes, so the photos can move to private storage.
The browser also stops calling the API's own address: every call goes through the website's address.

## Non-goals

- Hiding photos or addresses from browser tools completely: not possible (see the milestone file).
- Website photos of destinations, trips, hotels and vehicles stay public.
- The private bucket and moving the old receipts: the owner's steps, after this slice is live.
- The receipt PDFs of payments: they already need a sign-in.

## Acceptance criteria

- AC-1 Given an expense with a receipt, when staff open the receipt from the Expenses tab or the expense's page, then the app
  asks for a fresh link and shows the photo full screen, as today.
- AC-2 Given the link is on its way, then the viewer shows that it is loading, and it can be closed.
- AC-3 Given a receipt opened again later, or the photo fails because its link ran out, then a new link is asked for.
  An old link is never used again.
- AC-4 Given the expense's page, then a "View receipt" button opens the receipt, and "No receipt photo" shows when there is none.
- AC-5 Given staff just added a photo on the add or edit form, when they open it before saving, then they see it from
  their own device, because the private address opens nothing.
- AC-6 Given the edit form of an expense with a saved receipt, when staff open it, then it works as AC-1. Saving without touching
  the photo keeps it; replacing or removing it works as today.
- AC-7 Given any receipt photo, then it does not go through the website's photo resizing, which keeps copies for 31 days.
- AC-8 Given receipts are still in the public bucket, then all of the above works the same. So this can go live before the owner's setup.
- AC-9 Given any page, when the browser needs data, then the call goes to the website's own address.
- AC-10 Given the built website, then the API's address is in none of the files the browser downloads.

## Affected modules

- `src/app/admin/trip-runs/[id]`: the receipt viewer, the photo part of the forms, the Expenses tab and the expense's page.
- `src/hooks`: the receipt upload, a new hook for the link, and the public trip, departure and review lists.
- `src/lib/api`: the direct API connection becomes server only. `/status` checks through the website's address too.
- `docs/reference/full-test-flow.md` (both repos): open a receipt again after saving.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getExpenseReceipt` | expense id | `200` `url`, `expiresAt`; `404`; `503` |

The client already has it. `receiptUrl` on an expense now only says that there is a receipt; it is never opened.

## Data and transaction behavior

- The link is not kept after the viewer closes, and is never put in an address or in browser storage.
- The form still sends `receiptUrl` exactly as the API gave it.

## Authorization behavior

As the expense today: super admin, admin and accounts see all; operations only the runs they are on. The API enforces it.

## Error behavior

| Case | The viewer shows |
| --- | --- |
| The link or the photo does not load | "We could not open this receipt." and "Try again" |
| `404` | "This receipt is no longer available." |
| `401` | sign in again, as everywhere |

## Observability behavior

The link is never logged or sent in an error report.

## Assumptions

- The website's server still calls the API directly; visitors cannot see those calls.
- Calls through our own address carry the visitor's address to the API, so its limits keep counting each visitor.
- A receipt that was opened before this slice may stay in the website's photo cache for up to 31 days, at a long address.

## Decisions

Owner, January 1st, 2027:

- Q1 A: a "View receipt" button in place of the small picture, on the edit form too. The photo loads only when it is pressed.

## Build notes

- Guests' quote and contact forms also went straight to the API. They now use the website's address too; the API still links
  a lead to the customer when they are signed in.
- On phones the add and edit expense forms were about 18 px wider than their card (the Amount field). Fixed here too.
- Looked at in 320, 375 and 1280 px with test data in place of the API: a new link at each opening, no console errors.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3 | component | `ReceiptViewer.test.tsx` (new), the Expenses tab's test | fresh link, loading, again, try again |
| AC-4 | component | `ExpenseReadView.test.tsx` | receipt, and none |
| AC-5, AC-6 | component | `ReceiptPhoto.test.tsx`, `EditExpenseForm.test.tsx` | own device; kept, replaced, removed |
| AC-7 | component | `ReceiptViewer.test.tsx` | the photo's address is the link itself |
| AC-8 | component | same | a link to the public bucket |
| AC-9 | unit | the four public hooks' tests, `use-api-status.test.ts` | own address |
| AC-10 | build | the built files | searched for the API's address |
| AC-1, AC-4, AC-5 | browser | 375 and 1280 px | looked at, with test data |

AC-9 is in `src/hooks/own-address.test.ts` and `use-me.test.ts`; AC-10 in `browser-bundle.test.ts` and `npm run check:bundles`.

- Red (January 1st, 2027): the link route was never asked, the photo button did not exist, and five browser calls went to the API.
- Green: see `docs/PROGRESS.md`.
