# M5-05 notes

Research trail and owner Q&A for `M5-05-booking-request-flow.spec.md`.

## Findings while drafting (December 10th, 2026)

- The dialog is one short step (M5-10 Q2 A), with no contact fields: the customer is signed in.
- The mockups label the dates per kind: trip "Departure date" and "Return date (optional)", hotel "Check-in" and
  "Check-out (optional)", vehicle "From" and "To (optional)".
- The dialog's last line, "We reply to Amna Siddiqui on +92 300 1234567. Change in your profile", reads the phone
  from `getMe`. A customer who signed up with Google may have no phone, and the API does not need one; staff confirm
  on WhatsApp or by phone, hence Q1.
- The My bookings chips show counts; the API list takes a `status` filter, so each count is that filter's
  `meta.total`.
- A cancelled request with a `cancelReason` was cancelled by staff; without one, by the customer (mockup note).

## Questions and answers (December 10th, 2026)

The owner answered all three M5 questions in one message: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.
Records QnAs in respective notes."

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | A customer with no phone (Bilal signed up with Google) | A send anyway, "We reply by email to … Add a phone in your profile for a faster answer."; B "Send request" off until a phone is added; C a phone field in the dialog (the API has none) | A | A |

## Approval

Approved by the owner on December 10th, 2026, in the same message.
