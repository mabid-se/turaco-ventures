import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { tripRunsReportHandler } from '@/test/handlers/reports'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import ReportsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => ReportsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/reports (spec M6-06)', () => {
  it('is titled Reports', () => {
    expect(metadata.title).toBe('Reports | Turaco Ventures')
  })

  it.each(['sales', 'operations'] as const)('sends %s to /403 (AC-1)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it.each(['super_admin', 'admin', 'accounts'] as const)(
    'opens for %s and asks for the range in the URL (AC-1, AC-2)',
    async (role) => {
      signInAs(role)
      const report = tripRunsReportHandler()
      server.use(report.handler)

      renderWithQuery(await open({ from: '2026-11-01', to: '2026-11-30' }))

      expect(screen.getByRole('heading', { level: 1, name: 'Reports' })).toBeInTheDocument()
      await waitFor(() => expect(report.requests).toHaveLength(1))
      const query = new URL(report.requests[0]!.url).searchParams
      expect(query.get('from')).toBe('2026-11-01')
      expect(query.get('to')).toBe('2026-11-30')
    },
  )
})
