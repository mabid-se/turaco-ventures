import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'

/** A pending invite for a sales person, as `GET /public/staff-invites/{token}` returns it (spec M2-01 AC-8). */
export const pendingInvite = {
  email: 'bilal.ahmed@example.com',
  role: 'sales',
  expiresAt: '2026-11-23T09:30:00.000Z',
  expired: false,
} satisfies components['schemas']['PublicStaffInviteResponseDto']

/** The API's standard error shape. */
export const apiError = (status: number, message: string, errors: { field: string; message: string }[] = []) =>
  HttpResponse.json({ statusCode: status, message, errors }, { status })

type Answer = () => Response | Promise<Response>

/** Reads the invite on the page's own origin and records each request. */
export function inviteHandler(answer: Answer = () => HttpResponse.json(pendingInvite)) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/v1/public/staff-invites/:token'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}

/** Accepts the invite and records each JSON body. */
export function acceptHandler(
  answer: Answer = () => HttpResponse.json({ email: pendingInvite.email, role: 'sales' }, { status: 201 }),
) {
  const bodies: Record<string, unknown>[] = []
  const handler = http.post(pageUrl('/api/v1/public/staff-invites/:token/accept'), async ({ request }) => {
    bodies.push((await request.json()) as Record<string, unknown>)
    return answer()
  })
  return { handler, bodies }
}
