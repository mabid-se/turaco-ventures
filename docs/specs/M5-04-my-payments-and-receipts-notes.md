# M5-04 notes

Research trail for `M5-04-my-payments-and-receipts.spec.md`.

## Findings while drafting (December 10th, 2026)

- `listMyPayments` and `getMyPaymentReceipt` are not in the generated client yet: API `M5-03-me-payments-and-receipts`
  was a draft when this spec was started and was being built on the API branch `M5-03-Payments-Receipts`.
- The mockup `m5-05-my-payments.html` links "For QT-2026-0019" to the quote. The first draft of this spec asked
  whether to add `quotationId` to the API row (Q1, recommended A). Before the reply, the API M5-03 spec was approved
  with `quotationId` on each row ("rows carry `quotationId` because the approved web mockup links the quote number"),
  so the question was dropped and AC-2 links the number.
- The receipt PDF is the one staff download (API M6-04), named like `RC-2026-0047.pdf`.

## Approval

Approved by the owner on December 10th, 2026 ("1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved."). No question was
left for this slice.
