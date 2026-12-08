import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LEAD_ID } from '@/test/handlers/lead-detail'
import { meHandler, staffUser } from '@/test/handlers/me'
import { builderHandlers } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewQuotationPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => NewQuotationPage({ searchParams: Promise.resolve({ leadId: LEAD_ID }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/quotations/new (spec M4-03)', () => {
  it('is titled New quotation', () => {
    expect(metadata.title).toBe('New quotation | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('shows %s the 403 card (Authorization behavior)', async (role) => {
    signInAs(role)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { name: 'You do not have access to this page' })).toBeInTheDocument()
    expect(screen.getByText('Your role can read quotations but not make them.')).toBeInTheDocument()
  })

  it('shows sales the builder for the lead (AC-2)', async () => {
    signInAs('sales')
    builderHandlers().use()

    renderWithQuery(await open())

    expect(await screen.findByRole('heading', { level: 1, name: 'New quotation' })).toBeInTheDocument()
  })
})
