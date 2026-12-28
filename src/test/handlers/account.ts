import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'
import { pageUrl } from './me'
import { type asNewApi, publicQuote } from './public-quote'
import { page } from './staff'

type Schemas = components['schemas']
type Itinerary = Schemas['ItineraryDto']
type MyQuoteRow = Schemas['MyQuoteListItemDto']
type BookingRequest = Schemas['BookingRequestDto']
type MyQuote = Schemas['MyQuoteDto']
type MyPayment = Schemas['MyPaymentDto']
export type Answer = (request: Request) => Response | Promise<Response>

/** Amna's accepted Murree trip, starting eight days after the sample today (Thursday, December 10th, 2026). */
export const murreeItinerary = (overrides: Partial<Itinerary> = {}): Itinerary => ({
  quotationId: '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
  quotationNumber: 'QT-2026-0019',
  trip: { slug: 'murree-nathia-gali-winter', title: 'Murree & Nathia Gali winter getaway', coverImageUrl: null },
  startDate: '2026-12-18',
  endDate: '2026-12-20',
  people: 3,
  days: [
    {
      dayNumber: 1,
      date: '2026-12-18',
      title: 'Islamabad to Murree',
      details: 'We leave Islamabad after breakfast and spend the afternoon on Mall Road.',
      meals: ['breakfast', 'dinner'],
      overnightPlace: 'Murree',
      travelTime: '2 hours',
      stops: [
        { time: '07:00', label: 'Pickup in Islamabad' },
        { time: '10:00', label: 'Check in at the hotel in Murree' },
      ],
    },
    {
      dayNumber: 2,
      date: '2026-12-19',
      title: 'Nathia Gali and the Pipeline Track',
      details: 'A slow morning drive to the Galyat and the forest walk from Dunga Gali.',
      meals: [],
      overnightPlace: null,
      travelTime: null,
      stops: [],
    },
  ],
  ...overrides,
})

/** Amna's newest quotation, sent and still valid. */
export const myQuoteRow = (overrides: Partial<MyQuoteRow> = {}): MyQuoteRow => ({
  id: '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f',
  number: 'QT-2026-0031',
  status: 'sent',
  type: 'trip',
  issuedOn: '2026-12-08',
  travelStartDate: '2026-12-24',
  validUntil: '2026-12-15',
  total: 98000,
  ...overrides,
})

/** Amna's pending request for the Hunza trip. */
export const hunzaRequest = (overrides: Partial<BookingRequest> = {}): BookingRequest => ({
  id: '9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b',
  status: 'pending',
  kind: 'trip',
  item: {
    id: 'b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e',
    slug: 'hunza-attabad-winter',
    name: 'Hunza & Attabad Lake in winter',
    coverImageUrl: null,
  },
  travelStartDate: '2026-12-24',
  travelEndDate: '2026-12-28',
  people: 2,
  notes: 'Vegetarian meals for one of us, please.',
  cancelReason: null,
  quotation: null,
  createdAt: '2026-12-09T13:05:00.000Z',
  cancelledAt: null,
  ...overrides,
})

/** Records each request, so a test can read its query. */
function recorded(path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http.get(pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

export const myItinerariesHandler = (answer: Answer = () => HttpResponse.json(page([murreeItinerary()]))) =>
  recorded('/api/v1/me/itineraries', answer)

export const myQuotesHandler = (answer: Answer = () => HttpResponse.json(page([myQuoteRow()]))) =>
  recorded('/api/v1/me/quotes', answer)

export const myBookingRequestsHandler = (answer: Answer = () => HttpResponse.json(page([hunzaRequest()]))) =>
  recorded('/api/v1/me/booking-requests', answer)

/** Amna's past Skardu trip (travelled in September). */
export const skarduItinerary = (overrides: Partial<Itinerary> = {}): Itinerary => ({
  quotationId: 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f',
  quotationNumber: 'QT-2026-0004',
  trip: { slug: 'skardu-shangrila', title: 'Skardu & Shangrila', coverImageUrl: null },
  startDate: '2026-09-24',
  endDate: '2026-09-28',
  people: 2,
  days: [],
  ...overrides,
})

/** The API's standard 500 answer. */
export const serverError = () =>
  HttpResponse.json({ statusCode: 500, message: 'Something went wrong', errors: [] }, { status: 500 })

/** `count` quotations, newest first, numbered down from QT-2026-0031 (spec M5-02 AC-1, AC-3). */
export const quoteRows = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    myQuoteRow({
      id: `3c4d5e6f-7a8b-4c9d-8e0f-${String(index).padStart(12, '0')}`,
      number: `QT-2026-${String(31 - index).padStart(4, '0')}`,
    }),
  )

/** QT-2026-0031 for Amna as `getMyQuote` answers it: the public quote's fields and the id (spec M5-02 AC-4). */
export const myQuote = (overrides: Partial<MyQuote> = {}): MyQuote => ({
  ...publicQuote,
  id: '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f',
  number: 'QT-2026-0031',
  customerName: 'Amna Siddiqui',
  issuedOn: '2026-12-08',
  travelStartDate: '2026-12-24',
  validUntil: '2026-12-15',
  ...overrides,
})

/** `GET /api/v1/me/quotes/{id}` server to server (the detail page reads it with the forwarded cookie). */
export const myQuoteHandler = (answer: MyQuote | ReturnType<typeof asNewApi> | number = myQuote()) => {
  const requests: Request[] = []
  const handler = http.get(apiUrl('/api/v1/me/quotes/:id'), ({ request }) => {
    requests.push(request.clone())
    if (typeof answer === 'number') return new HttpResponse(null, { status: answer })
    return HttpResponse.json(answer)
  })
  return { handler, requests }
}

/** `GET /api/v1/me/quotes/{id}/pdf` from the browser; a PDF by default. */
export const myQuotePdfHandler = (
  answer: Answer = () => new HttpResponse('%PDF-1.7', { headers: { 'content-type': 'application/pdf' } }),
) => recorded('/api/v1/me/quotes/:id/pdf', answer)

/** Amna's mobile wallet payment for her Murree trip (mockup `m5-05`). */
export const walletPayment = (overrides: Partial<MyPayment> = {}): MyPayment => ({
  id: 'd4e5f6a7-b8c9-4d0e-8f1a-2b3c4d5e6f70',
  receiptNumber: 'RC-2026-0047',
  amount: 31500,
  method: 'mobile_wallet',
  paidAt: '2026-12-09T06:30:00.000Z',
  reference: 'JC-552190',
  quotationId: '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
  quotationNumber: 'QT-2026-0019',
  tripTitle: 'Murree & Nathia Gali winter getaway',
  ...overrides,
})

/** A cash payment with no reference and no quotation (an older trip). */
export const cashPayment = (overrides: Partial<MyPayment> = {}): MyPayment => ({
  id: 'e5f6a7b8-c9d0-4e1f-8a2b-3c4d5e6f7a81',
  receiptNumber: 'RC-2026-0021',
  amount: 38000,
  method: 'cash',
  paidAt: '2026-09-23T10:00:00.000Z',
  reference: null,
  quotationId: null,
  quotationNumber: null,
  tripTitle: 'Skardu & Shangrila',
  ...overrides,
})

export const myPaymentsHandler = (answer: Answer = () => HttpResponse.json(page([walletPayment()]))) =>
  recorded('/api/v1/me/payments', answer)

/** `GET /api/v1/me/payments/{id}/receipt` from the browser; a PDF by default. */
export const myReceiptHandler = (
  answer: Answer = () => new HttpResponse('%PDF-1.7', { headers: { 'content-type': 'application/pdf' } }),
) => recorded('/api/v1/me/payments/:id/receipt', answer)

/** `POST /api/v1/me/booking-requests` from the browser; records each body. 201 with the new request by default. */
export const createBookingRequestHandler = (
  answer: (body: unknown) => Response | Promise<Response> = () => HttpResponse.json(hunzaRequest(), { status: 201 }),
) => {
  const bodies: unknown[] = []
  const handler = http.post(pageUrl('/api/v1/me/booking-requests'), async ({ request }) => {
    const body = await request.json()
    bodies.push(body)
    return answer(body)
  })
  return { handler, bodies }
}

/** `GET /api/v1/me/booking-requests/{id}` from the browser. */
export const myBookingRequestHandler = (answer: Answer = () => HttpResponse.json(hunzaRequest())) =>
  recorded('/api/v1/me/booking-requests/:id', answer)

/** `PATCH /api/v1/me/booking-requests/{id}/cancel` from the browser; cancelled now by default. */
export const cancelBookingRequestHandler = (
  answer: Answer = () =>
    HttpResponse.json(hunzaRequest({ status: 'cancelled', cancelledAt: '2026-12-10T08:00:00.000Z' })),
) => {
  const requests: Request[] = []
  const handler = http.patch(pageUrl('/api/v1/me/booking-requests/:id/cancel'), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** An API error answer with its status and message. */
export const apiError = (status: number, message = 'Something went wrong') =>
  HttpResponse.json({ statusCode: status, message, errors: [] }, { status })
