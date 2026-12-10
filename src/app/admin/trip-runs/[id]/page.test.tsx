import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { allCategoriesHandler, expenseListHandler } from '@/test/handlers/expenses'
import { RUN_ID, tripRunHandler, tripRunSummaryHandler } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import TripRunPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (searchParams: Record<string, string> = {}) =>
  TripRunPage({ params: Promise.resolve({ id: RUN_ID }), searchParams: Promise.resolve(searchParams) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/trip-runs/[id] (spec M6-01 AC-7, AC-11)', () => {
  it('is titled Trip run', () => {
    expect(metadata.title).toBe('Trip run | Turaco Ventures')
  })

  it('opens the run with the actions for operations', async () => {
    signInAs('operations')
    server.use(tripRunHandler().handler)

    renderWithQuery(await open())

    expect(await screen.findByRole('heading', { level: 1, name: 'Hunza and Skardu family trip' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })

  it('opens the run read only for accounts', async () => {
    signInAs('accounts')
    server.use(tripRunHandler().handler)

    renderWithQuery(await open())

    expect(await screen.findByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
  })

  it('opens on the Expenses tab with its filters from the URL (spec M6-04 AC-1, AC-4)', async () => {
    signInAs('accounts')
    const expenses = expenseListHandler()
    server.use(
      tripRunHandler().handler,
      tripRunSummaryHandler().handler,
      expenses.handler,
      allCategoriesHandler().handler,
    )

    renderWithQuery(await open({ tab: 'expenses', method: 'cash' }))

    expect(await screen.findByRole('tab', { name: 'Expenses' })).toHaveAttribute('aria-selected', 'true')
    await screen.findByText('Diesel, Skardu')
    expect(new URL(expenses.requests[0]!.url).searchParams.get('paymentMethod')).toBe('cash')
  })
})
