# M6-05 Payments ledger and record payment: notes

Spec: `docs/specs/M6-05-payments-ledger-and-record-payment.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has every operation (`listTripRunPayments`, `createPayment`, `getPayment`,
  `updatePayment`, `archivePayment`, `getPaymentReceipt`, `getPaymentWhatsappText`); no sync needed. The web's
  `openapi.json` differs from the API's only by the unmerged API `M6-02b` day totals.
- `listTripRunPayments` allows `pageSize` up to 50, as the expenses list; the spec uses 50 with the page in the URL.
- Mockup `m6-02` Payments tab: three cards (Expected, Received, Balance due) in part paid, fully paid and no
  quotation states; table at `lg`, cards below; the row menu has Download receipt and WhatsApp text for everyone,
  Edit and Archive hidden for admin and sales; "Record payment" hidden for admin and sales.
- Mockup tabs: sales sees only Payments (Overview and Expenses hidden), operations has no Payments tab. Today sales
  gets no tab row at all (web M6-02 test "shows sales no tab row"); that test changes with AC-1.
- The mockup's "Payment recorded" line shows only the fully paid case ("The run is now fully paid."); the line for a
  part payment and for a run without a quotation is Q1. `createPayment` answers the payment only, so the line comes
  from the list's `totals` after the refresh.
- The API and the PDF say "Fully paid" when `balanceDue` is 0 or below (API M6-04 AC-6); the mockup copies that.
  Q2 asks whether an overpayment should also be shown.
- "Open in WhatsApp" has no phone number: the mockup reads "Opens WhatsApp, where you pick the chat" (the run has no
  customer phone).
- New wording not in the mockup: the edit toast "Payment updated" with "RC-2026-0052 · PKR 100,000. The totals are
  updated." (built like the mockup's "Payment archived" toast), and "We could not download the receipt" (web M5-04).
- The quotation's WhatsApp text dialog (web M4-05, `WhatsappTextPanel`) has the same tabs, editable text, copy and
  open; the payment dialog reuses its panel.
- Maestro: `ad14` to `ad17` exist; this slice adds `ad18`.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Line after "Payment recorded" | A balance due now or fully paid, none without quotation; B no line | A | A |
| Q2 | Overpaid run | A "Fully paid" only; B also "PKR 5,000 above the expected total" | B | B |

Owner, December 11th, 2026: "keep the suggestions, but stay aligned with docs".

## Keeping the docs aligned (December 11th, 2026)

- Q2 B is new against the approved mockup: DESIGN.md's summary card row now names the overpaid line, so the rule
  lives in one place. The `m6-02` mockup still shows only "Nothing left to pay"; mockups change only in a mockup
  task, so this note is the pointer (as M6-04b did for `m6-03`).
- The extra amount is the API's `balanceDue` shown without its minus sign; the web adds nothing up.
- The Overview's "Against the quotation" list (web M6-02 AC-4) has no muted line under "Fully paid", so it stays as
  built; the receipt PDF and the WhatsApp text stay as API M6-04 AC-6 ("Fully paid").
- Q1 A uses the dialog's own "Balance due now" wording (AC-5), so the before and after lines read alike.

## Built (December 11th, 2026)

- The tab URL (`tripRunTabOf`, `tripRunSearch`, new `tripRunViewOf`) moved from `src/lib/expenses.ts` to
  `src/lib/trip-run-tabs.ts`, as `expenses.ts` passed the 200-line lint limit; `?tab=payments&page=2` gives the page to
  the open tab. The old test "?tab=payments opens the Overview" changed with AC-1.
- The quotation's `WhatsappTextPanel.tsx` moved to `src/app/admin/_components/WhatsappText/TextPanel.tsx`, and its
  dialog body to `WhatsappText/index.tsx`; it takes the text hook (`useWhatsappText` or `usePaymentWhatsappText`), the
  link and the not-found lines. The M4-05 tests pass unchanged.
- The record and edit form hooks are in `src/hooks/use-payment-form.ts` (`use-payments.ts` passed the 150-line limit).
  `SummaryCard` left the Overview for `[id]/_components/SummaryCard.tsx`.
- New wording, not in the mockup: the form's intro drops the balance part when nothing is due ("The receipt number is
  given when you save." alone); the recorded line shows its balance part only once the list has the new totals.
- Two test queries were wrong, not the code: the Time label carries the required mark (`/^Time/`, as M6-03), and a
  table row's header cell is a `rowheader`.
- The sales "Trip run not found" on another lead's run shows in the tab when the payments list answers 404.

