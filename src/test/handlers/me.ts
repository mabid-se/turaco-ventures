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
  secondPhone: null,
  city: null,
  preferredContact: null,
  emergencyContact: null,
  dateOfBirth: null,
  role: 'sales',
  isActive: true,
  lastSignInAt: '2026-11-17T04:00:00.000Z',
  signInMethods: ['email'],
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

/** A signed-in customer (spec M2-01). */
export const customerUser = {
  ...salesUser,
  id: '5d1c9e7a-2b4f-4c3d-8e9f-0a1b2c3d4e5f',
  name: 'Amna Siddiqui',
  email: 'amna.siddiqui@example.com',
  phone: null,
  role: 'customer',
} satisfies components['schemas']['MeResponseDto']

type Role = components['schemas']['MeResponseDto']['role']

export const STAFF_ROLES = ['super_admin', 'admin', 'sales', 'operations', 'accounts'] as const

/** A signed-in staff member with the given role (spec M2-03), for example `staffUser('operations', 'Usman Tariq')`. */
export const staffUser = (role: Exclude<Role, 'customer'>, name = 'Ayesha Khan') =>
  ({ ...salesUser, role, name }) satisfies components['schemas']['MeResponseDto']

/** The page's own origin: browser calls go there and Next.js rewrites them to the API (spec M2-00). */
export const pageUrl = (path: string) =>
  new URL(path, typeof window === 'undefined' ? 'http://localhost:3000' : window.location.origin).toString()

/** Answers `GET /api/v1/me` on the page's origin (the header and sign-in, spec M2-01) and counts the requests. */
export function sessionMeHandler(answer: () => Response = meUnauthorized) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/v1/me'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}

type MeAnswer = (body: Record<string, unknown>) => Response | Promise<Response>

/**
 * Answers `PATCH /api/v1/me` on the page's origin (spec M2-07 AC-4) and records each JSON body. By default it answers
 * the given user with the sent fields applied as the API would (phones as E.164).
 */
export function updateMeHandler(answer?: MeAnswer, user: components['schemas']['MeResponseDto'] = customerUser) {
  const bodies: Record<string, unknown>[] = []
  const handler = http.patch(pageUrl('/api/v1/me'), async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>
    bodies.push(body)
    return answer ? answer(body) : HttpResponse.json({ ...user, ...savedFields(body) })
  })
  return { handler, bodies }
}

const e164 = (code: unknown, number: unknown) => `${String(code)}${String(number).replace(/\D/g, '')}`

/** The `PATCH /me` body as `GET /me` fields (API M2-14 AC-2 to AC-5). */
function savedFields(body: Record<string, unknown>) {
  const { countryCode, phoneNumber, secondCountryCode, secondPhoneNumber, emergencyContact, ...rest } = body
  const emergency = emergencyContact as { name: string; countryCode: string; phoneNumber: string } | null | undefined
  return {
    ...rest,
    ...(phoneNumber !== undefined && { phone: phoneNumber === null ? null : e164(countryCode, phoneNumber) }),
    ...(secondPhoneNumber !== undefined && {
      secondPhone: secondPhoneNumber === null ? null : e164(secondCountryCode, secondPhoneNumber),
    }),
    ...(emergency !== undefined && {
      emergencyContact: emergency && {
        name: emergency.name,
        phone: e164(emergency.countryCode, emergency.phoneNumber),
      },
    }),
  }
}
