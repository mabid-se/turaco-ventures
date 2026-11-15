import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'

/** A signed-in sales user, as `GET /api/v1/me` returns it (spec M2-00). */
export const salesUser = {
  id: '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d',
  name: 'Ayesha Khan',
  email: 'ayesha@example.com',
  emailVerified: true,
  image: null,
  phone: '+923001234567',
  role: 'sales',
  isActive: true,
  createdAt: '2026-11-11T09:30:00.000Z',
} satisfies components['schemas']['MeResponseDto']

/** Answers `GET /me` on the API origin and records each request, so tests can read the forwarded cookie. */
export function meHandler(answer: () => Response = () => HttpResponse.json(salesUser)) {
  const requests: Request[] = []
  const handler = http.get(apiUrl('/api/v1/me'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}

/** The API's 401 for a signed-out or deactivated user (standard error shape). */
export const meUnauthorized = () =>
  HttpResponse.json({ statusCode: 401, message: 'Please sign in to continue', errors: [] }, { status: 401 })
