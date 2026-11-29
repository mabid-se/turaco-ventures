import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'

type LeadListItem = components['schemas']['LeadListItemDto']
type Answer = () => Response | Promise<Response>

/** A website lead as `GET /admin/leads` lists it (spec M2-04); override the fields a test is about. */
export const leadItem = (overrides: Partial<LeadListItem> = {}): LeadListItem => ({
  id: '7c1e2d3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
  leadNumber: 'TV 2611.58',
  name: 'Hamza Iqbal',
  phone: '+923001234567',
  preferredContact: 'whatsapp',
  requestType: 'trip',
  source: 'website',
  status: 'new',
  city: 'Lahore',
  trip: { id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', title: 'Naran, Kaghan & Babusar Top Tour', slug: 'naran' },
  destination: null,
  destinationText: null,
  travelStartDate: '2026-12-04',
  travelEndDate: '2026-12-08',
  adults: 2,
  children: 0,
  assignedTo: null,
  createdAt: '2026-11-17T04:42:00.000Z',
  ...overrides,
})

/** The five newest leads of the `m2-07` mockup, newest first. */
export const newestLeads: LeadListItem[] = [
  leadItem(),
  leadItem({
    id: '8d2f3e4a-5b6c-4d7e-9f8a-0b1c2d3e4f5a',
    name: 'Mehwish Siddiqui',
    requestType: 'hotel',
    trip: null,
    destination: { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Hunza', slug: 'hunza' },
    assignedTo: { id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f', name: 'Bilal Ahmed', image: null },
    createdAt: '2026-11-17T03:15:00.000Z',
  }),
  leadItem({
    id: '9e3a4f5b-6c7d-4e8f-8a9b-1c2d3e4f5a6b',
    name: 'Faisal Mahmood',
    requestType: 'transport',
    status: 'in_discussion',
    trip: null,
    destinationText: 'Skardu and Shigar',
    assignedTo: { id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f', name: 'Bilal Ahmed', image: null },
    createdAt: '2026-11-16T14:30:00.000Z',
  }),
  leadItem({
    id: '0f4b5a6c-7d8e-4f9a-9b0c-2d3e4f5a6b7c',
    name: 'Rabia Anwar',
    status: 'quoted',
    assignedTo: { id: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f8a', name: 'Sara Malik', image: null },
    createdAt: '2026-11-16T06:05:00.000Z',
  }),
  leadItem({
    id: '1a5c6b7d-8e9f-4a0b-8c1d-3e4f5a6b7c8d',
    name: 'Kamran Shah',
    requestType: 'general',
    trip: null,
    createdAt: '2026-11-15T16:42:00.000Z',
  }),
]

/** Answers `GET /api/v1/admin/dashboard` on the page's origin (the rewrite) and records each request. */
export function dashboardHandler(answer: Answer = () => HttpResponse.json(dashboardCounts())) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/v1/admin/dashboard'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}

export const dashboardCounts = (newLeads = 7) => ({ newLeads, openQuotations: 0, upcomingTripRuns: 0 })

/** Answers `GET /api/v1/admin/leads` on the page's origin and records each request. */
export function leadsHandler(answer: Answer = () => HttpResponse.json(leadList(newestLeads))) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/v1/admin/leads'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}

export const leadList = (data: LeadListItem[], meta: { page?: number; pageSize?: number; total?: number } = {}) => ({
  data,
  meta: { page: 1, pageSize: 5, total: data.length, ...meta },
})
