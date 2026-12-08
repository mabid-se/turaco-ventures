import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { builderHandlers, QUOTATION_ID } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import QuotationPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => QuotationPage({ params: Promise.resolve({ id: QUOTATION_ID }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/quotations/[id] (spec M4-03, M4-11)', () => {
  it('is titled Quotation', () => {
    expect(metadata.title).toBe('Quotation | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('shows %s the read view, read only (spec M4-11 AC-10)', async (role) => {
    signInAs(role)
    builderHandlers().use()

    renderWithQuery(await open())

    expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })

  it('shows sales the draft (AC-10)', async () => {
    signInAs('sales')
    builderHandlers().use()

    renderWithQuery(await open())

    expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toBeInTheDocument()
  })
})
