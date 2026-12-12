import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'

import { pageUrl } from './me'
import { page } from './staff'

type Visit = components['schemas']['VisitDto']
type Answer = (request: Request) => Response | Promise<Response>

/** Amna's signed-in visit from a Facebook ad, December 12th, 2026, 7:20 PM in Pakistan (spec M7-08 AC-2). */
export const registeredVisit = (overrides: Partial<Visit> = {}): Visit => ({
  id: 'v-amna',
  startedAt: '2026-12-12T14:20:00.000Z',
  ip: '39.32.0.1',
  location: {
    countryCode: 'PK',
    country: 'Pakistan',
    province: 'Islamabad',
    city: 'Islamabad',
    latitude: 33.7,
    longitude: 73.1,
  },
  path: '/trips/hunza-valley',
  referrer: 'https://www.facebook.com',
  utmSource: 'facebook',
  utmMedium: 'paid',
  utmCampaign: 'winter-hunza',
  isBot: false,
  user: { id: 'u-amna', name: 'Amna Siddiqui', email: 'amna.siddiqui@example.com', image: null },
  ...overrides,
})

/** A guest who came from Google search, with no known location. */
export const guestVisit = registeredVisit({
  id: 'v-guest',
  startedAt: '2026-12-12T10:05:00.000Z',
  ip: '203.0.113.50',
  location: null,
  path: '/',
  referrer: 'https://www.google.com',
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  user: null,
})

/** A direct visit by Googlebot, listed only with `includeBots=true`. */
export const botVisit = registeredVisit({
  id: 'v-bot',
  ip: '66.249.66.1',
  location: null,
  path: '/destinations',
  referrer: null,
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  isBot: true,
  user: null,
})

function recorded(method: 'get' | 'post', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /api/v1/admin/visits`: Amna and the guest. */
export const visitsHandler = (answer: Answer = () => HttpResponse.json(page([registeredVisit(), guestVisit]))) =>
  recorded('get', '/api/v1/admin/visits', answer)

/** `POST /api/v1/public/visits`: `204`, as the API answers a new or a repeated visit id. */
export const reportVisitHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('post', '/api/v1/public/visits', answer)
