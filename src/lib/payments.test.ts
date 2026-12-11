import { describe, expect, it } from 'vitest'

import { payment } from '@/test/handlers/payments'

import {
  paymentChangedLine,
  balanceCard,
  balanceLine,
  createPaymentBody,
  paymentDefaults,
  type PaymentFormInput,
  paymentFormValues,
  paymentListQuery,
  paymentSchema,
  paymentSummary,
  recordedLine,
  recordIntro,
  updatePaymentBody,
} from './payments'

/** Thursday, December 10th, 2026, 3:20 PM in Pakistan (10:20 UTC), the mockup's "today". */
const NOW = new Date('2026-12-10T10:20:00.000Z')

const valid = (overrides: Partial<PaymentFormInput> = {}): PaymentFormInput => ({
  ...paymentDefaults(NOW),
  amount: '186000',
  ...overrides,
})

const errorsOf = (input: PaymentFormInput, now = NOW) => {
  const result = paymentSchema(now).safeParse(input)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

const totals = (expected: number | null, received: number) => ({
  expected,
  received,
  balanceDue: expected === null ? null : expected - received,
})

describe('the record payment form (spec M6-05 AC-5)', () => {
  it('starts empty with Cash, today and now on the Pakistan clock', () => {
    expect(paymentDefaults(NOW)).toEqual({
      amount: '',
      method: 'cash',
      date: '2026-12-10',
      time: '15:20',
      reference: '',
      note: '',
    })
  })

  it('takes whole rupees from 1 to 10,000,000, with or without commas', () => {
    expect(errorsOf(valid({ amount: '186,000' }))).toEqual({})
    const message = 'Enter an amount from PKR 1 to PKR 10,000,000.'
    for (const amount of ['', '0', '10000001', '12.5', '-5', 'abc']) {
      expect(errorsOf(valid({ amount }))).toEqual({ amount: message })
    }
  })

  it('refuses a time in the future, a long reference and a long note', () => {
    expect(errorsOf(valid({ time: '15:30' }))).toEqual({ time: 'The time cannot be in the future.' })
    expect(errorsOf(valid({ reference: 'x'.repeat(101) }))).toEqual({ reference: 'Use 100 characters or fewer' })
    expect(errorsOf(valid({ note: 'x'.repeat(501) }))).toEqual({ note: 'Use 500 characters or fewer' })
  })

  it('sends the Pakistan time as UTC, and leaves out an empty reference and note', () => {
    const values = paymentSchema(NOW).parse(valid({ amount: '186,000', time: '09:00' }))
    expect(createPaymentBody(values)).toEqual({ amount: 186000, method: 'cash', paidAt: '2026-12-10T04:00:00.000Z' })

    const full = paymentSchema(NOW).parse(valid({ method: 'cheque', reference: ' CHQ-1 ', note: 'At the office' }))
    expect(createPaymentBody(full)).toMatchObject({ method: 'cheque', reference: 'CHQ-1', note: 'At the office' })
  })
})

describe('editing a payment (spec M6-05 AC-7)', () => {
  const saved = payment({ amount: 100000, method: 'mobile_wallet', reference: 'EP-730412', note: 'Easypaisa' })

  it('fills the form from the saved payment in Pakistan time', () => {
    expect(paymentFormValues(saved)).toEqual({
      amount: '100000',
      method: 'mobile_wallet',
      date: '2026-12-06',
      time: '11:30',
      reference: 'EP-730412',
      note: 'Easypaisa',
    })
  })

  it('keeps the saved instant when the date and time are untouched, and clears empty fields with null', () => {
    const values = paymentSchema(NOW).parse({ ...paymentFormValues(saved), reference: '', note: '' })
    expect(updatePaymentBody(values, saved)).toEqual({
      amount: 100000,
      method: 'mobile_wallet',
      paidAt: saved.paidAt,
      reference: null,
      note: null,
    })

    const moved = paymentSchema(NOW).parse({ ...paymentFormValues(saved), time: '12:00' })
    expect(updatePaymentBody(moved, saved).paidAt).toBe('2026-12-06T07:00:00.000Z')
  })
})

describe('the payment lines (spec M6-05 AC-5, AC-6, AC-8)', () => {
  it('says the balance due now, fully paid, or nothing without a quotation (Q1 A)', () => {
    expect(balanceLine(totals(486000, 300000))).toBe('Balance due now: PKR 186,000.')
    expect(balanceLine(totals(486000, 486000))).toBe('The run is now fully paid.')
    expect(balanceLine(totals(486000, 491000))).toBe('The run is now fully paid.')
    expect(balanceLine(totals(null, 300000))).toBeNull()
  })

  it('opens the form with the balance due, and the receipt number to come (AC-5)', () => {
    const rest = 'The receipt number is given when you save.'
    expect(recordIntro(totals(486000, 300000))).toBe(`Balance due now: PKR 186,000. ${rest}`)
    expect(recordIntro(totals(486000, 486000))).toBe(rest)
    expect(recordIntro(totals(null, 300000))).toBe(rest)
  })

  it('names the recorded payment, the archive confirm and the toasts', () => {
    const saved = payment({ receiptNumber: 'RC-2026-0052', amount: 100000 })
    expect(recordedLine(payment({ amount: 186000, paidAt: '2026-12-10T05:00:00.000Z' }))).toBe(
      'PKR 186,000 · Cash · December 10th, 2026.',
    )
    expect(paymentSummary(saved)).toBe('PKR 100,000 · December 6th, 2026')
    expect(paymentChangedLine(saved)).toBe('RC-2026-0052 · PKR 100,000. The totals are updated.')
  })
})

describe('balanceCard (spec M6-05 AC-2, Q2 B)', () => {
  it('shows the amount left, fully paid, the extra amount, or none without a quotation', () => {
    expect(balanceCard(totals(486000, 300000))).toEqual({ kind: 'due', note: 'Expected minus received' })
    expect(balanceCard(totals(486000, 486000))).toEqual({ kind: 'paid', note: 'Nothing left to pay' })
    expect(balanceCard(totals(486000, 491000))).toEqual({ kind: 'paid', note: 'PKR 5,000 above the expected total' })
    expect(balanceCard(totals(null, 300000))).toEqual({ kind: 'none', note: 'There is no expected total' })
  })
})

describe('paymentListQuery (spec M6-05 AC-3)', () => {
  it('asks for pages of 50', () => {
    expect(paymentListQuery(2)).toEqual({ page: 2, pageSize: 50 })
  })
})
