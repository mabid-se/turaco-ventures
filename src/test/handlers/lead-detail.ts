import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'

type LeadDetail = components['schemas']['LeadDetailResponseDto']
type LeadNote = components['schemas']['LeadNoteDto']
type StaffOption = components['schemas']['StaffOptionDto']
type Answer = (request: Request) => Response | Promise<Response>

export const LEAD_ID = '7c1e2d3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f'

/** The people who may hold a lead, A to Z, as `GET /admin/staff/options` lists them (API M2-13 AC-10). */
export const staffOptions: StaffOption[] = [
  { id: '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d', name: 'Ayesha Khan', image: null, role: 'admin' },
  { id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f', name: 'Bilal Ahmed', image: null, role: 'sales' },
  { id: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f8a', name: 'Sara Malik', image: null, role: 'sales' },
  { id: '5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8a9b', name: 'Zainab Ali', image: null, role: 'super_admin' },
]

/** The signed-in admin of the detail tests: Ayesha Khan, the first staff option. */
export const ME = staffOptions[0]!

export const leadNote = (overrides: Partial<LeadNote> = {}): LeadNote => ({
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  text: 'Called once, no answer. Sent the trip details on WhatsApp.',
  kind: 'staff',
  author: { id: staffOptions[1]!.id, name: 'Bilal Ahmed', image: null },
  createdAt: '2026-11-17T04:58:00.000Z',
  ...overrides,
})

/** The `m2-10` sample lead: a website trip lead with a hotel and a vehicle, unassigned and New. */
export const leadDetail = (overrides: Partial<LeadDetail> = {}): LeadDetail => ({
  id: LEAD_ID,
  leadNumber: 'TV 2611.58',
  name: 'Hamza Iqbal',
  phone: '+923014567890',
  preferredContact: 'whatsapp',
  email: 'hamza.iqbal@example.com',
  city: 'Lahore',
  profession: null,
  requestType: 'trip',
  source: 'website',
  status: 'new',
  category: 'families',
  trip: { id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', title: 'Naran, Kaghan & Babusar Top', slug: 'naran' },
  departure: { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6f', startDate: '2026-12-04' },
  destination: null,
  destinationText: null,
  startCity: 'Islamabad',
  travelStartDate: '2026-12-04',
  travelEndDate: '2026-12-08',
  days: 5,
  adults: 2,
  children: 1,
  message: 'Can we get a room with a heater? We are travelling with our 6-year-old son.',
  archivedAt: null,
  items: [
    {
      id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e70',
      kind: 'hotel',
      hotel: { id: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80', name: 'Pine Park Shogran', slug: 'pine-park-shogran' },
      roomType: { id: '5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8a90', name: 'Deluxe Double' },
      rooms: 2,
      vehicle: null,
      vehicles: null,
    },
    {
      id: '6f7a8b9c-0d1e-4f2a-9b3c-5d6e7f8a9b01',
      kind: 'vehicle',
      hotel: null,
      roomType: null,
      rooms: null,
      vehicle: { id: '7a8b9c0d-1e2f-4a3b-8c4d-6e7f8a9b0c12', name: 'Toyota Hiace', slug: 'toyota-hiace' },
      vehicles: 1,
    },
  ],
  account: { id: '8b9c0d1e-2f3a-4b4c-9d5e-7f8a9b0c1d23', name: 'Hamza Iqbal', email: 'hamza.iqbal@example.com' },
  assignedTo: null,
  notes: [
    leadNote(),
    leadNote({
      id: '0b1c2d3e-4f5a-4b6c-9d7e-8f9a0b1c2d3e',
      text: 'Status changed from New to In discussion',
      kind: 'history',
      author: { id: staffOptions[3]!.id, name: 'Zainab Ali', image: null },
      createdAt: '2026-11-17T06:42:00.000Z',
    }),
  ],
  createdAt: '2026-11-17T04:42:00.000Z',
  updatedAt: '2026-11-17T06:42:00.000Z',
  ...overrides,
})

function recorded(method: 'get' | 'patch' | 'post' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** Answers `GET /api/v1/admin/leads/:id` and records each request. */
export const leadHandler = (answer: Answer = () => HttpResponse.json(leadDetail())) =>
  recorded('get', '/api/v1/admin/leads/:id', answer)

/** Answers `PATCH /api/v1/admin/leads/:id`; by default the lead with the sent changes applied. */
export const updateLeadHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { status?: LeadDetail['status']; assignedToId?: string | null }
    const person = staffOptions.find((option) => option.id === body.assignedToId)
    const assignedTo = person ? { id: person.id, name: person.name, image: null } : null
    return HttpResponse.json(
      leadDetail({ ...(body.status && { status: body.status }), ...('assignedToId' in body && { assignedTo }) }),
    )
  },
) => recorded('patch', '/api/v1/admin/leads/:id', answer)

/** Answers `POST /api/v1/admin/leads/:id/notes` with the typed note. */
export const createLeadNoteHandler = (
  answer: Answer = async (request) => {
    const { text } = (await request.json()) as { text: string }
    return HttpResponse.json(
      leadNote({ id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f', text, author: { id: ME.id, name: ME.name, image: null } }),
      { status: 201 },
    )
  },
) => recorded('post', '/api/v1/admin/leads/:id/notes', answer)

/** Answers `GET /api/v1/admin/staff/options` (super admin and admins). */
export const staffOptionsHandler = (answer: Answer = () => HttpResponse.json({ data: staffOptions })) =>
  recorded('get', '/api/v1/admin/staff/options', answer)

/** The lead `POST /api/v1/admin/leads` adds in the tests (spec M4-02 AC-4). */
export const NEW_LEAD_ID = '9d0e1f2a-3b4c-4d5e-8f6a-7b8c9d0e1f2a'

/** Answers `POST /api/v1/admin/leads` with lead TV 2611.59, named and sourced as sent (API M4-01). */
export const createLeadHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { name: string; source: LeadDetail['source'] }
    return HttpResponse.json(
      leadDetail({ id: NEW_LEAD_ID, leadNumber: 'TV 2611.59', name: body.name, source: body.source, notes: [] }),
      { status: 201 },
    )
  },
) => recorded('post', '/api/v1/admin/leads', answer)

/** Answers `DELETE /api/v1/admin/leads/:id` with the archived lead (API M4-01). */
export const archiveLeadHandler = (
  answer: Answer = () => HttpResponse.json(leadDetail({ archivedAt: '2026-11-17T08:00:00.000Z' })),
) => recorded('delete', '/api/v1/admin/leads/:id', answer)

type AccountMatch = components['schemas']['LeadAccountMatchDto']

/** A customer account with the lead's phone and email (API M5-06): Hamza, joined November 3rd, 2026. */
export const accountMatch = (overrides: Partial<AccountMatch> = {}): AccountMatch => ({
  id: '8b9c0d1e-2f3a-4b4c-9d5e-7f8a9b0c1d23',
  name: 'Hamza Iqbal',
  email: 'hamza.iqbal@example.com',
  phone: '+923014567890',
  image: null,
  matchedOn: ['phone', 'email'],
  createdAt: '2026-11-03T05:00:00.000Z',
  ...overrides,
})

/** Answers `GET /api/v1/admin/leads/:id/account-matches`; none by default. */
export const accountMatchesHandler = (answer: Answer = () => HttpResponse.json({ data: [] })) =>
  recorded('get', '/api/v1/admin/leads/:id/account-matches', answer)

/** Answers `POST /api/v1/admin/leads/:id/link-user` with the linked lead and its new history note. */
export const linkLeadHandler = (
  answer: Answer = () =>
    HttpResponse.json(
      leadDetail({
        notes: [
          leadNote({
            id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
            text: 'Linked to customer account Hamza Iqbal',
            kind: 'history',
            createdAt: '2026-12-10T08:00:00.000Z',
          }),
        ],
      }),
    ),
) => recorded('post', '/api/v1/admin/leads/:id/link-user', answer)
