import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'

type StaffMember = components['schemas']['StaffMemberResponseDto']
type StaffInvite = components['schemas']['StaffInviteResponseDto']
type CreatedInvite = components['schemas']['CreatedStaffInviteResponseDto']
type Answer = (request: Request) => Response | Promise<Response>

/** The signed-in super admin of the staff tests, as in the mockup `m2-11`: Ayesha Khan. */
export const SUPER_ADMIN_ID = '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d'

export const staffMember = (overrides: Partial<StaffMember> = {}): StaffMember => ({
  id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f',
  name: 'Bilal Ahmed',
  email: 'bilal.ahmed@example.com',
  phone: '+923334445566',
  image: null,
  role: 'sales',
  isActive: true,
  createdAt: '2026-10-28T09:30:00.000Z',
  ...overrides,
})

/** The team of the mockup, A to Z as the API sorts it (API M2-03 AC-6). */
export const team: StaffMember[] = [
  staffMember({
    id: SUPER_ADMIN_ID,
    name: 'Ayesha Khan',
    email: 'ayesha.khan@example.com',
    phone: '+923001112233',
    role: 'super_admin',
    createdAt: '2026-10-20T09:30:00.000Z',
  }),
  staffMember(),
  staffMember({
    id: '7a8b9c0d-1e2f-4a3b-8c4d-6e7f8a9b0c1d',
    name: 'Farhan Qadir',
    email: 'farhan.qadir@example.com',
    phone: '+923217778899',
    isActive: false,
    createdAt: '2026-10-25T09:30:00.000Z',
  }),
  staffMember({
    id: '5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8a9b',
    name: 'Usman Tariq',
    email: 'usman.tariq@example.com',
    phone: null,
    image: 'https://lh3.googleusercontent.com/a/usman',
    role: 'operations',
    createdAt: '2026-11-05T09:30:00.000Z',
  }),
]

export const BILAL = team[1]!
export const FARHAN = team[2]!

export const staffInvite = (overrides: Partial<StaffInvite> = {}): StaffInvite => ({
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  email: 'farah.naz@example.com',
  role: 'sales',
  status: 'pending',
  expiresAt: '2026-12-02T09:30:00.000Z',
  createdAt: '2026-11-25T09:30:00.000Z',
  invitedBy: { id: SUPER_ADMIN_ID, name: 'Ayesha Khan' },
  ...overrides,
})

/** The outstanding invites of the mockup, newest first: two pending, one expired (API M2-03 AC-12). */
export const invites: StaffInvite[] = [
  staffInvite(),
  staffInvite({
    id: '0b1c2d3e-4f5a-4b6c-9d7e-8f9a0b1c2d3e',
    email: 'imran.shah@example.com',
    role: 'operations',
    expiresAt: '2026-11-30T09:30:00.000Z',
    createdAt: '2026-11-23T09:30:00.000Z',
  }),
  staffInvite({
    id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
    email: 'omar.farooq@example.com',
    role: 'accounts',
    status: 'expired',
    expiresAt: '2026-11-20T09:30:00.000Z',
    createdAt: '2026-11-13T09:30:00.000Z',
    invitedBy: null,
  }),
]

export const createdInvite = (overrides: Partial<CreatedInvite> = {}): CreatedInvite => ({
  ...staffInvite({ id: '2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f6a', email: 'kiran.ali@example.com' }),
  status: 'pending',
  expiresAt: '2026-12-03T09:30:00.000Z',
  invitedBy: { id: SUPER_ADMIN_ID, name: 'Ayesha Khan' },
  inviteUrl: 'https://turacoventures.vercel.app/accept-invite?token=sample-token',
  ...overrides,
})

/** A page of rows in the API's pagination shape. */
export const page = <Row>(data: Row[], meta: { page?: number; pageSize?: number; total?: number } = {}) => ({
  data,
  meta: { page: 1, pageSize: 20, total: data.length, ...meta },
})

/** Records a clone of each request, so a test can read its query or body after the answer. */
function recorded(method: 'get' | 'post' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/**
 * Answers `GET /api/v1/admin/staff`. By default the team, but a one-row count request (`pageSize=1`, the header's
 * count, Q2 A) gets a total of 8, so the header and the list can be told apart.
 */
export const staffListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/staff', (request) => {
    if (new URL(request.url).searchParams.get('pageSize') === '1') {
      return HttpResponse.json(page(team.slice(0, 1), { pageSize: 1, total: 8 }))
    }
    return answer ? answer(request) : HttpResponse.json(page(team))
  })

/** Answers `GET /api/v1/admin/staff/invites`; the pending count request (`status=pending`) gets a total of 2. */
export const invitesHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/staff/invites', (request) => {
    if (new URL(request.url).searchParams.get('status') === 'pending') {
      return HttpResponse.json(page(invites.slice(0, 1), { pageSize: 1, total: 2 }))
    }
    return answer ? answer(request) : HttpResponse.json(page(invites))
  })

export const createInviteHandler = (answer: Answer = () => HttpResponse.json(createdInvite(), { status: 201 })) =>
  recorded('post', '/api/v1/admin/staff/invites', answer)

/** Answers `PATCH /api/v1/admin/staff/:id` with Bilal and the sent change applied. */
export const updateStaffHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...BILAL, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/staff/:id', answer)

export const cancelInviteHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/staff/invites/:id', answer)
