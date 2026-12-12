import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'

import { pageUrl } from './me'
import { page } from './staff'

type IpBlock = components['schemas']['IpBlockDto']
type RefusedRequest = components['schemas']['RefusedRequestDto']
type Answer = (request: Request) => Response | Promise<Response>

/** An automatic block in force since December 13th, 2026, 2:00 PM in Pakistan, for 1 hour (spec M7-09 AC-3). */
export const automaticBlock = (overrides: Partial<IpBlock> = {}): IpBlock => ({
  id: 'b-auto',
  ip: '203.0.113.50',
  kind: 'automatic',
  status: 'active',
  reason: '20 refused requests in 10 minutes',
  startsAt: '2026-12-13T09:00:00.000Z',
  endsAt: '2026-12-13T10:00:00.000Z',
  endedAt: null,
  createdBy: null,
  endedBy: null,
  stoppedCount: 14,
  ...overrides,
})

/** Hina's manual block with no end, unblocked by Ayesha on December 12th, 2026, 3:30 PM. */
export const endedManualBlock = automaticBlock({
  id: 'b-manual',
  ip: '198.51.100.7',
  kind: 'manual',
  status: 'ended',
  reason: 'Sent 500 quote requests in an hour',
  startsAt: '2026-12-11T05:00:00.000Z',
  endsAt: null,
  endedAt: '2026-12-12T10:30:00.000Z',
  createdBy: { id: 'u-hina', name: 'Hina Raza' },
  endedBy: { id: 'u-ayesha', name: 'Ayesha Khan' },
  stoppedCount: 3,
})

/** A quote request refused for too many requests, from Islamabad, December 13th, 2026, 1:55 PM (spec M7-09 AC-4). */
export const refusedRequest = (overrides: Partial<RefusedRequest> = {}): RefusedRequest => ({
  id: 'r-quote',
  createdAt: '2026-12-13T08:55:00.000Z',
  ip: '203.0.113.50',
  location: {
    countryCode: 'PK',
    country: 'Pakistan',
    province: 'Islamabad',
    city: 'Islamabad',
    latitude: 33.7,
    longitude: 73.1,
  },
  method: 'POST',
  path: '/api/v1/public/quote-requests',
  reason: 'rate_limit',
  ...overrides,
})

/** A failed spam check from an address the API could not read. */
export const unknownIpRefusal = refusedRequest({
  id: 'r-unknown',
  createdAt: '2026-12-13T08:40:00.000Z',
  ip: null,
  location: null,
  path: '/api/v1/public/contact',
  reason: 'turnstile',
})

function recorded(method: 'get' | 'post' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /api/v1/admin/ip-blocks`: the automatic block in force and Hina's ended one. */
export const ipBlocksHandler = (answer: Answer = () => HttpResponse.json(page([automaticBlock(), endedManualBlock]))) =>
  recorded('get', '/api/v1/admin/ip-blocks', answer)

/** `GET /api/v1/admin/refused-requests`: the quote request and the failed spam check. */
export const refusedRequestsHandler = (
  answer: Answer = () => HttpResponse.json(page([refusedRequest(), unknownIpRefusal])),
) => recorded('get', '/api/v1/admin/refused-requests', answer)

/** `POST /api/v1/admin/ip-blocks`: `201` with the new manual block, as the request named it. */
export const createIpBlockHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { ip: string; reason: string; endsAt?: string }
    return HttpResponse.json(
      automaticBlock({
        id: 'b-new',
        kind: 'manual',
        ip: body.ip,
        reason: body.reason,
        endsAt: body.endsAt ?? null,
        createdBy: { id: 'u-ayesha', name: 'Ayesha Khan' },
        stoppedCount: 0,
      }),
      { status: 201 },
    )
  },
) => recorded('post', '/api/v1/admin/ip-blocks', answer)

/** `DELETE /api/v1/admin/ip-blocks/:id`: `204`. */
export const endIpBlockHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/ip-blocks/:id', answer)
