import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, recorded } from './admin-trips'
import { RUN_ID, RUN_NUMBER } from './trip-runs'

// A trip run's payments (spec M6-05, mockup `m6-02` Payments; API M6-03, M6-04). Each handler records its requests.

type Schemas = components['schemas']
type Payment = Schemas['PaymentDto']
type Totals = Schemas['PaymentTotalsDto']
type CreatePayment = Schemas['CreatePaymentDto']

export const PAYMENT_ID = '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f'
/** Hina Raza (accounts), who received the sample payments. */
const HINA = { id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f', name: 'Hina Raza' }

/** RC-2026-0052: PKR 100,000 in cash on December 6th, 2026, 11:30 AM in Pakistan. */
export const payment = (overrides: Partial<Payment> = {}): Payment => ({
  id: PAYMENT_ID,
  receiptNumber: 'RC-2026-0052',
  tripRun: { id: RUN_ID, number: RUN_NUMBER, title: 'Hunza and Skardu family trip' },
  amount: 100000,
  method: 'cash',
  paidAt: '2026-12-06T06:30:00.000Z',
  reference: null,
  note: null,
  receivedBy: HINA,
  createdAt: '2026-12-06T06:31:00.000Z',
  updatedAt: '2026-12-06T06:31:00.000Z',
  ...overrides,
})

/** The mockup's part-paid rows, latest `paidAt` first as the API sorts them. */
export const paymentRows: Payment[] = [
  payment({ method: 'mobile_wallet', reference: 'EP-730412', note: "Second instalment, from Farhan's Easypaisa" }),
  payment({
    id: 'pay-41',
    receiptNumber: 'RC-2026-0041',
    amount: 200000,
    method: 'bank_transfer',
    paidAt: '2026-11-29T07:00:00.000Z',
    reference: 'TRX-88213',
  }),
]

/** PKR 300,000 of the QT-2026-0031 total of PKR 486,000. */
export const PART_PAID: Totals = { expected: 486000, received: 300000, balanceDue: 186000 }

export const paymentList = (data = paymentRows, totals: Totals = PART_PAID, total = data.length) => ({
  data,
  meta: { page: 1, pageSize: 50, total },
  totals,
})

/** `GET /admin/trip-runs/:id/payments`: the part-paid rows and totals. */
export const paymentListHandler = (answer: Answer = () => HttpResponse.json(paymentList())) =>
  recorded('get', '/api/v1/admin/trip-runs/:id/payments', answer)

/** `POST /admin/trip-runs/:id/payments`: RC-2026-0058 from the sent fields. */
export const createPaymentHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as CreatePayment
    const saved = payment({
      id: 'pay-58',
      receiptNumber: 'RC-2026-0058',
      ...body,
      paidAt: body.paidAt ?? '2026-12-10T10:20:00.000Z',
      reference: body.reference ?? null,
      note: body.note ?? null,
    })
    return HttpResponse.json(saved, { status: 201 })
  },
) => recorded('post', '/api/v1/admin/trip-runs/:id/payments', answer)

/** `PATCH /admin/payments/:id`: the saved payment with the sent fields. */
export const updatePaymentHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json({ ...paymentRows[0]!, ...((await request.json()) as Partial<Payment>) }),
) => recorded('patch', '/api/v1/admin/payments/:id', answer)

export const archivePaymentHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/payments/:id', answer)

/** `GET /admin/payments/:id/receipt`: a small PDF file. */
export const paymentReceiptHandler = (
  answer: Answer = () =>
    new HttpResponse(new Blob(['%PDF-1.4'], { type: 'application/pdf' }), {
      headers: { 'Content-Type': 'application/pdf' },
    }),
) => recorded('get', '/api/v1/admin/payments/:id/receipt', answer)

/** The API M6-04 message for RC-2026-0052, in English or Urdu. */
export const paymentText = (lang: 'en' | 'ur') =>
  lang === 'en'
    ? 'Assalam o Alaikum Farhan Malik,\n\nThank you, we have received your payment. Receipt *RC-2026-0052*:'
    : 'السلام علیکم Farhan Malik،\n\nشکریہ، ہمیں آپ کی ادائیگی موصول ہو گئی ہے۔ رسید *RC-2026-0052*:'

/** `GET /admin/payments/:id/whatsapp-text?lang=`: the message in the asked language. */
export const paymentTextHandler = (
  answer: Answer = (request) => {
    const lang = new URL(request.url).searchParams.get('lang') === 'ur' ? 'ur' : 'en'
    return HttpResponse.json({ lang, text: paymentText(lang) })
  },
) => recorded('get', '/api/v1/admin/payments/:id/whatsapp-text', answer)
