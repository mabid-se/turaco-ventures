import { tz } from '@date-fns/tz'
import { format } from 'date-fns'
import { z } from 'zod'

import { PAYMENT_METHOD_NAMES } from '@/lib/account'
import type { components } from '@/lib/api/generated/schema'
import { spentAtOf } from '@/lib/expenses'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatDate } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'

// A trip run's payments (spec M6-05, mockup `m6-02` Payments): the record and edit form with the API's limits (API
// M6-03), and the lines built from the API's payments and totals. The web adds nothing up.

type Schemas = components['schemas']
export type Payment = Schemas['PaymentDto']
export type PaymentMethod = Schemas['PaymentMethod']
export type PaymentTotals = Schemas['PaymentTotalsDto']
export type CreatePayment = Schemas['CreatePaymentDto']
export type UpdatePayment = Schemas['UpdatePaymentDto']

export { PAYMENT_METHOD_NAMES }

const KARACHI = tz('Asia/Karachi')
const AMOUNT_MAX = 10_000_000
const WHOLE_RUPEES = /^\d{1,3}(,?\d{3})*$/
export const REFERENCE_MAX = 100
export const PAYMENT_NOTE_MAX = 500
const PAGE_SIZE = 50

export const PAYMENT_METHODS = Object.keys(PAYMENT_METHOD_NAMES) as PaymentMethod[]

/** AC-5: checked at Save, against the clock at that moment. */
export const paymentSchema = (now: Date = new Date()) =>
  z
    .object({
      amount: z
        .string()
        .trim()
        .refine((amount) => {
          const rupees = Number(amount.replaceAll(',', ''))
          return WHOLE_RUPEES.test(amount) && rupees >= 1 && rupees <= AMOUNT_MAX
        }, 'Enter an amount from PKR 1 to PKR 10,000,000.')
        .transform((amount) => Number(amount.replaceAll(',', ''))),
      method: z.enum(['cash', 'bank_transfer', 'mobile_wallet', 'cheque', 'other']),
      date: z.string().min(1, 'Choose the date'),
      time: z.string().min(1, 'Enter the time'),
      reference: z.string().trim().max(REFERENCE_MAX, 'Use 100 characters or fewer'),
      note: z.string().trim().max(PAYMENT_NOTE_MAX, 'Use 500 characters or fewer'),
    })
    .superRefine((values, context) => {
      if (!values.date || !values.time) return
      if (new Date(spentAtOf(values.date, values.time)) > now) {
        context.addIssue({ code: 'custom', path: ['time'], message: 'The time cannot be in the future.' })
      }
    })

export type PaymentFormInput = z.input<ReturnType<typeof paymentSchema>>
export type PaymentFormValues = z.output<ReturnType<typeof paymentSchema>>

/** An empty form: Cash, today and now on the Pakistan clock. */
export const paymentDefaults = (now: Date = new Date()): PaymentFormInput => ({
  amount: '',
  method: 'cash',
  date: pakistanToday(now),
  time: format(now, 'HH:mm', { in: KARACHI }),
  reference: '',
  note: '',
})

/** `POST /admin/trip-runs/:id/payments`: an empty reference or note is not sent. */
export function createPaymentBody(values: PaymentFormValues): CreatePayment {
  return {
    amount: values.amount,
    method: values.method,
    paidAt: spentAtOf(values.date, values.time),
    ...(values.reference && { reference: values.reference }),
    ...(values.note && { note: values.note }),
  }
}

const pakistanDateTime = (iso: string) => ({
  date: format(new Date(iso), 'yyyy-MM-dd', { in: KARACHI }),
  time: format(new Date(iso), 'HH:mm', { in: KARACHI }),
})

/** AC-7: the edit form filled in from the saved payment. */
export const paymentFormValues = (payment: Payment): PaymentFormInput => ({
  amount: String(payment.amount),
  method: payment.method,
  ...pakistanDateTime(payment.paidAt),
  reference: payment.reference ?? '',
  note: payment.note ?? '',
})

/** AC-7: `PATCH /admin/payments/:id`; a cleared field is `null`, an untouched date and time keep the instant. */
export function updatePaymentBody(values: PaymentFormValues, saved: Payment): UpdatePayment {
  const was = pakistanDateTime(saved.paidAt)
  const sameTime = was.date === values.date && was.time === values.time
  return {
    amount: values.amount,
    method: values.method,
    paidAt: sameTime ? saved.paidAt : spentAtOf(values.date, values.time),
    reference: values.reference || null,
    note: values.note || null,
  }
}

/** AC-5, AC-6 (Q1 A): "Balance due now: PKR 186,000." or "The run is now fully paid."; none without a quotation. */
export function balanceLine(totals: PaymentTotals) {
  if (totals.balanceDue === null) return null
  if (totals.balanceDue <= 0) return 'The run is now fully paid.'
  return `Balance due now: ${formatPKR(totals.balanceDue)}.`
}

/** AC-5: the line above the form; the balance only while some is due. */
export function recordIntro(totals: PaymentTotals) {
  const rest = 'The receipt number is given when you save.'
  if (totals.balanceDue === null || totals.balanceDue <= 0) return rest
  return `Balance due now: ${formatPKR(totals.balanceDue)}. ${rest}`
}

/** AC-2 (Q2 B): the Balance due card; an overpaid run names the API's extra amount. */
export function balanceCard(totals: PaymentTotals) {
  const due = totals.balanceDue
  if (due === null) return { kind: 'none' as const, note: 'There is no expected total' }
  if (due > 0) return { kind: 'due' as const, note: 'Expected minus received' }
  if (due === 0) return { kind: 'paid' as const, note: 'Nothing left to pay' }
  return { kind: 'paid' as const, note: `${formatPKR(-due)} above the expected total` }
}

/** AC-6: "PKR 186,000 · Cash · December 10th, 2026." */
export const recordedLine = (payment: Payment) =>
  `${formatPKR(payment.amount)} · ${PAYMENT_METHOD_NAMES[payment.method]} · ${formatDate(payment.paidAt)}.`

/** AC-8: "PKR 100,000 · December 6th, 2026" in the Archive confirm. */
export const paymentSummary = (payment: Payment) => `${formatPKR(payment.amount)} · ${formatDate(payment.paidAt)}`

/** AC-7, AC-8: the "Payment updated" and "Payment archived" toasts' line. */
export const paymentChangedLine = (payment: Payment) =>
  `${payment.receiptNumber} · ${formatPKR(payment.amount)}. The totals are updated.`

/** AC-3: `GET /admin/trip-runs/:id/payments` in pages of 50 (the API's largest). */
export const paymentListQuery = (page: number) => ({ page, pageSize: PAGE_SIZE })
