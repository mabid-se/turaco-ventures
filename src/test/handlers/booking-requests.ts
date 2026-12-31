import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'

import { pageUrl } from './me'
import { page } from './staff'

export type AdminBookingRequest = components['schemas']['AdminBookingRequestDto']
type Answer = (request: Request) => Response | Promise<Response>

export const BOOKING_ID = '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e'

/** Bilal's pending request for Lake View Lodge, sent December 10th, 2026 at 9:42 AM (mockup `m5-06`). */
export const adminBooking = (overrides: Partial<AdminBookingRequest> = {}): AdminBookingRequest => ({
  id: BOOKING_ID,
  number: 'BR-2026-0012',
  status: 'pending',
  kind: 'hotel',
  item: { id: 'h-lake', slug: 'lake-view-lodge', name: 'Lake View Lodge', coverImageUrl: null },
  travelStartDate: '2026-12-26',
  travelEndDate: '2026-12-28',
  people: 4,
  notes: 'Two rooms next to each other, please.',
  cancelReason: null,
  quotation: null,
  createdAt: '2026-12-10T04:42:00.000Z',
  cancelledAt: null,
  customer: {
    id: 'c-bilal',
    name: 'Bilal Ahmed',
    email: 'bilal@example.com',
    phone: '+923215550147',
    image: null,
  },
  updatedBy: null,
  updatedAt: '2026-12-10T04:42:00.000Z',
  ...overrides,
})

/** Amna's confirmed trip request, linked to QT-2026-0019 (mockup `m5-06`). */
export const confirmedBooking = adminBooking({
  id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f',
  number: 'BR-2026-0003',
  status: 'confirmed',
  kind: 'trip',
  item: {
    id: 't-murree',
    slug: 'murree-nathia-gali',
    name: 'Murree & Nathia Gali winter getaway',
    coverImageUrl: null,
  },
  travelStartDate: '2026-12-18',
  travelEndDate: '2026-12-20',
  people: 3,
  notes: null,
  quotation: { id: 'q19', number: 'QT-2026-0019' },
  createdAt: '2026-11-18T05:02:00.000Z',
  customer: { id: 'c-amna', name: 'Amna Siddiqui', email: 'amna@example.com', phone: null, image: null },
  updatedBy: { id: 's-sana', name: 'Sana Malik', image: null },
  updatedAt: '2026-11-19T06:00:00.000Z',
})

function recorded(method: 'get' | 'patch', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /api/v1/admin/booking-requests`: the two rows, and 3 waiting for the pending count (`pageSize=1`). */
export const listBookingRequestsHandler = (
  answer: Answer = (request) => {
    const query = new URL(request.url).searchParams
    if (query.get('pageSize') === '1') return HttpResponse.json(page([], { pageSize: 1, total: 3 }))
    return HttpResponse.json(page([adminBooking(), confirmedBooking]))
  },
) => recorded('get', '/api/v1/admin/booking-requests', answer)

/** `GET /api/v1/admin/booking-requests/:id`. */
export const bookingRequestHandler = (answer: Answer = () => HttpResponse.json(adminBooking())) =>
  recorded('get', '/api/v1/admin/booking-requests/:id', answer)

/** `PATCH /api/v1/admin/booking-requests/:id`: answers the request with the body applied. */
export const updateBookingRequestHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as Record<string, unknown>
    return HttpResponse.json(adminBooking({ ...body, updatedBy: { id: 's-ayesha', name: 'Ayesha Khan', image: null } }))
  },
) => recorded('patch', '/api/v1/admin/booking-requests/:id', answer)
