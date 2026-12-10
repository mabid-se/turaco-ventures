import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'

import { apiUrl } from './api-url'
import { pageUrl } from './me'
import { page } from './staff'

export type MyReview = components['schemas']['MyReviewDto']
type Answer = (request: Request) => Response | Promise<Response>

export const HUNZA_TRIP = {
  id: '7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d',
  slug: 'hunza-attabad-winter',
  title: 'Hunza & Attabad Lake in winter',
}
const REVIEW_TEXT = 'The guide was patient with our children and the hotel in Karimabad was warm and clean.'

/** Amna's pending review of the Hunza trip, sent December 8th, 2026 (mockup `m5-07`). */
export const myReview = (overrides: Partial<MyReview> = {}): MyReview => ({
  id: 'r-hunza',
  rating: 5,
  text: REVIEW_TEXT,
  travelMonth: '2026-10',
  trip: HUNZA_TRIP,
  status: 'pending',
  rejectionReason: null,
  travelledWithUs: false,
  createdAt: '2026-12-08T05:00:00.000Z',
  publishedAt: null,
  ...overrides,
})

/** A published general review, with "Travelled with us". */
export const publishedReview = myReview({
  id: 'r-general',
  rating: 4,
  text: 'Quick answers on WhatsApp and a fair price. We will book with them again next summer.',
  travelMonth: null,
  trip: null,
  status: 'published',
  travelledWithUs: true,
  createdAt: '2026-08-10T05:00:00.000Z',
  publishedAt: '2026-08-14T05:00:00.000Z',
})

/** A rejected review of the Murree trip with the staff reason. */
export const rejectedReview = myReview({
  id: 'r-murree',
  rating: 3,
  text: 'Good trip overall. Call Imran the driver on 0300 1112223, he is the best in Murree.',
  travelMonth: '2026-09',
  trip: { id: 't-murree', slug: 'murree-nathia-gali', title: 'Murree & Nathia Gali winter getaway' },
  status: 'rejected',
  rejectionReason: "Please leave out the driver's phone number.",
  createdAt: '2026-09-20T05:00:00.000Z',
})

function recorded(method: 'get' | 'post' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /api/v1/me/reviews`: the three reviews by default. */
export const myReviewsHandler = (
  answer: Answer = () => HttpResponse.json(page([myReview(), rejectedReview, publishedReview])),
) => recorded('get', '/api/v1/me/reviews', answer)

/** `POST /api/v1/me/reviews`: 201 with a pending review. */
export const createReviewHandler = (answer: Answer = () => HttpResponse.json(myReview(), { status: 201 })) =>
  recorded('post', '/api/v1/me/reviews', answer)

/** `PATCH /api/v1/me/reviews/:id`. */
export const updateReviewHandler = (answer: Answer = () => HttpResponse.json(myReview())) =>
  recorded('patch', '/api/v1/me/reviews/:id', answer)

/** `DELETE /api/v1/me/reviews/:id`: 204. */
export const deleteReviewHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/me/reviews/:id', answer)

export type AdminReview = components['schemas']['AdminReviewDto']

/** Amna's pending review as staff see it (mockup `m5-08`), received December 8th, 2026 at 7:20 PM. */
export const adminReview = (overrides: Partial<AdminReview> = {}): AdminReview => ({
  ...myReview({ createdAt: '2026-12-08T14:20:00.000Z' }),
  isFeatured: false,
  customer: { id: 'c-amna', name: 'Amna Siddiqui', email: 'amna@example.com', image: null },
  moderatedBy: null,
  ...overrides,
})

/** Bilal's published, featured general review, published by Sana Malik. */
export const featuredReview = adminReview({
  id: 'r-bilal',
  rating: 4,
  text: 'Quick answers on WhatsApp and a fair price. We will book with them again next summer.',
  travelMonth: null,
  trip: null,
  status: 'published',
  isFeatured: true,
  publishedAt: '2026-11-02T05:00:00.000Z',
  createdAt: '2026-11-01T05:00:00.000Z',
  customer: { id: 'c-bilal', name: 'Bilal Ahmed', email: 'bilal@example.com', image: null },
  moderatedBy: { id: 's-sana', name: 'Sana Malik', image: null },
})

/** `GET /api/v1/admin/reviews`: the two rows, and 3 waiting for the pending count (`pageSize=1`). */
export const adminReviewsHandler = (
  answer: Answer = (request) => {
    if (new URL(request.url).searchParams.get('pageSize') === '1') {
      return HttpResponse.json(page([], { pageSize: 1, total: 3 }))
    }
    return HttpResponse.json(page([adminReview(), featuredReview]))
  },
) => recorded('get', '/api/v1/admin/reviews', answer)

/** `PATCH /api/v1/admin/reviews/:id`: answers the review with the body applied. */
export const moderateReviewHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as Partial<AdminReview>
    return HttpResponse.json(
      adminReview({ ...body, moderatedBy: { id: 's-ayesha', name: 'Ayesha Khan', image: null } }),
    )
  },
) => recorded('patch', '/api/v1/admin/reviews/:id', answer)

export type PublicReview = components['schemas']['PublicReviewDto']
export type PublicReviewList = components['schemas']['PublicReviewListDto']

/** Ayesha K. from Lahore on the Naran trip, October 2026 (mockup `m1-05`). */
export const publicReview = (overrides: Partial<PublicReview> = {}): PublicReview => ({
  id: 'p1',
  rating: 5,
  text: 'Our guide knew every stop and the hotel at Naran was spotless.',
  travelMonth: '2026-10',
  author: { displayName: 'Ayesha K.', city: 'Lahore' },
  trip: { slug: 'naran-kaghan-babusar', title: 'Naran, Kaghan & Babusar Top' },
  travelledWithUs: false,
  publishedAt: '2026-11-02T05:00:00.000Z',
  ...overrides,
})

/** A page of public reviews with the trip's summary. */
export const publicReviewPage = (
  data: PublicReview[],
  { page: pageNumber = 1, total = data.length, average = 4.6 as number | null } = {},
): PublicReviewList => ({
  data,
  meta: { page: pageNumber, pageSize: 6, total },
  summary: { averageRating: average, count: total },
})

/** `GET /api/v1/public/reviews` on the API origin, recording each request. */
export const publicReviewsHandler = (answer: Answer) => {
  const requests: Request[] = []
  const handler = http.get(apiUrl('/api/v1/public/reviews'), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}
