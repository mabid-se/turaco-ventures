import { http, HttpResponse } from 'msw'

import type { InsightsAnswer } from '@/lib/insights'
import { pageUrl } from '@/test/handlers/me'

const counts = (handled: number, confirmed: number) => ({
  handled,
  confirmed,
  successRate: handled === 0 ? null : Math.round((confirmed / handled) * 100),
})

export const NARAN_TRIP_ID = '9f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a'
export const HUNZA_TRIP_ID = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d'
export const BILAL_ID = '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f'

const person = (userId: string, name: string, handled: number, confirmed: number, sent: number, accepted: number) => ({
  userId,
  name,
  image: null,
  ...counts(handled, confirmed),
  quotationsSent: sent,
  quotationsAccepted: accepted,
})

/** November 2026 as the mockup `m4-06` shows it to an admin: 48 leads, 12 confirmed. */
export const insightsAnswer = (overrides: Partial<InsightsAnswer> = {}): InsightsAnswer => ({
  period: { from: '2026-11-01', to: '2026-11-30' },
  team: { ...counts(48, 12), quotationsSent: 21, quotationsAccepted: 9 },
  people: [
    person('u-ayesha', 'Ayesha Khan', 6, 2, 4, 2),
    person(BILAL_ID, 'Bilal Ahmed', 18, 5, 8, 4),
    person('u-sana', 'Sana Javed', 11, 2, 4, 1),
  ],
  byMonth: [{ month: '2026-11', ...counts(48, 12) }],
  bySource: [
    { source: 'website', ...counts(18, 3) },
    { source: 'whatsapp', ...counts(13, 4) },
    { source: 'call', ...counts(8, 2) },
    { source: 'walk_in', ...counts(2, 1) },
    { source: 'facebook', ...counts(5, 1) },
    { source: 'instagram', ...counts(2, 1) },
  ],
  byTrip: [
    {
      tripId: NARAN_TRIP_ID,
      tripSlug: 'naran-kaghan-babusar-top',
      title: 'Naran, Kaghan & Babusar Top',
      isOther: false,
      ...counts(16, 5),
    },
    {
      tripId: HUNZA_TRIP_ID,
      tripSlug: 'hunza-valley-escape',
      title: 'Hunza Valley Escape',
      isOther: false,
      ...counts(12, 3),
    },
    { tripId: null, tripSlug: null, title: null, isOther: false, ...counts(14, 3) },
    { tripId: null, tripSlug: null, title: null, isOther: true, ...counts(6, 1) },
  ],
  byCity: [
    { city: 'Lahore', isOther: false, ...counts(20, 6) },
    { city: 'Islamabad', isOther: false, ...counts(15, 4) },
    { city: null, isOther: false, ...counts(9, 1) },
    { city: null, isOther: true, ...counts(4, 1) },
  ],
  highlights: {
    bestMonth: { month: '2026-11', confirmed: 12 },
    topTrip: {
      tripId: NARAN_TRIP_ID,
      tripSlug: 'naran-kaghan-babusar-top',
      title: 'Naran, Kaghan & Babusar Top',
      confirmed: 5,
    },
    topSource: { source: 'whatsapp', confirmed: 4 },
    topPerson: { userId: BILAL_ID, name: 'Bilal Ahmed', confirmed: 5 },
  },
  ...overrides,
})

type Answer = (request: Request) => Response | Promise<Response>

/** `GET /api/v1/admin/dashboard/insights`, recording each request. */
export function insightsHandler(answer: Answer = () => HttpResponse.json(insightsAnswer())) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/v1/admin/dashboard/insights'), ({ request }) => {
    requests.push(request)
    return answer(request)
  })
  return { handler, requests }
}
