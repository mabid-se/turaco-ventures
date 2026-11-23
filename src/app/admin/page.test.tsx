import { render, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import AdminPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  setRequestCookie(SESSION_COOKIE)
  server.use(meHandler(() => HttpResponse.json(staffUser('operations', 'Usman Tariq'))).handler)
})

afterEach(() => {
  vi.useRealTimers()
  setRequestCookie('')
})

describe('/admin placeholder dashboard (spec M2-03 AC-3, Q2)', () => {
  it('is titled Dashboard', () => {
    expect(metadata.title).toBe('Dashboard | Turaco Ventures')
  })

  it('greets the person by first name for the hour in Pakistan', async () => {
    vi.setSystemTime(new Date('2026-11-24T04:00:00Z'))

    render(await AdminPage())

    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Usman' })).toBeInTheDocument()
  })

  it('says good evening after 5 PM', async () => {
    vi.setSystemTime(new Date('2026-11-24T14:30:00Z'))

    render(await AdminPage())

    expect(screen.getByRole('heading', { level: 1, name: 'Good evening, Usman' })).toBeInTheDocument()
  })
})
