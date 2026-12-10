import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'
import { page } from './staff'

type Schemas = components['schemas']
type Itinerary = Schemas['ItineraryDto']
type MyQuoteRow = Schemas['MyQuoteListItemDto']
type BookingRequest = Schemas['BookingRequestDto']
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
      travelTime: '2 hours on the road',
      stops: [
        { time: '07:00', label: 'Pickup in Islamabad' },
        { time: '10:00', label: 'Check in at the hotel in Murree' },
      ],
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

/** The API's standard 500 answer. */
export const serverError = () =>
  HttpResponse.json({ statusCode: 500, message: 'Something went wrong', errors: [] }, { status: 500 })
