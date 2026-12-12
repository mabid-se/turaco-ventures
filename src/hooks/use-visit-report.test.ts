import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { reportVisitHandler } from '@/test/handlers/visits'
import { server } from '@/test/msw/server'

import { useVisitReport } from './use-visit-report'

const MINUTE = 60_000
const START = new Date('2026-12-13T09:00:00.000Z')

const visitCookie = () => document.cookie.match(/turaco_visit=([^.;]+)\.(\d+)/)
const clearCookie = () => {
  document.cookie = 'turaco_visit=; Max-Age=0; Path=/'
}
const bodies = (requests: Request[]) => Promise.all(requests.map((request) => request.clone().json()))

/** Opens `url` in this tab, then renders the reporter on its page; `rerender` moves to the next page. */
function openPage(url: string) {
  window.history.replaceState(null, '', url)
  return renderHook(({ path }) => useVisitReport(path), {
    initialProps: { path: new URL(url, location.href).pathname },
  })
}
const moveTo = (view: ReturnType<typeof openPage>, url: string) => {
  window.history.replaceState(null, '', url)
  view.rerender({ path: new URL(url, location.href).pathname })
}
/** Lets the reporter's after-load timer run, then waits for nothing more to be sent. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(START)
  clearCookie()
})
afterEach(() => {
  vi.useRealTimers()
  clearCookie()
  window.history.replaceState(null, '', '/')
})

describe('useVisitReport (spec M7-08 AC-6, AC-7)', () => {
  it('reports a new visit once, with its first page and campaign tags, and keeps its id in the cookie', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)

    openPage('/trips/hunza-valley?utm_source=facebook&utm_medium=paid&utm_campaign=winter-hunza')

    await waitFor(() => expect(report.requests).toHaveLength(1))
    const [body] = await bodies(report.requests)
    expect(body).toEqual({
      visitId: visitCookie()?.[1],
      path: '/trips/hunza-valley',
      utmSource: 'facebook',
      utmMedium: 'paid',
      utmCampaign: 'winter-hunza',
    })
    expect(visitCookie()?.[2]).toBe(String(START.getTime()))
  })

  it('sends nothing for the next pages of the same visit, and moves its time on', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    const view = openPage('/')
    await waitFor(() => expect(report.requests).toHaveLength(1))
    const id = visitCookie()?.[1]

    vi.setSystemTime(START.getTime() + 20 * MINUTE)
    moveTo(view, '/trips')
    await settle()

    expect(report.requests).toHaveLength(1)
    expect(visitCookie()?.slice(1)).toEqual([id, String(START.getTime() + 20 * MINUTE)])
  })

  it('counts a page in another tab within 30 minutes as the same visit', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    openPage('/').unmount()
    await waitFor(() => expect(report.requests).toHaveLength(1))

    vi.setSystemTime(START.getTime() + 10 * MINUTE)
    openPage('/hotels')
    await settle()

    expect(report.requests).toHaveLength(1)
  })

  it('starts a new visit after 30 minutes with no page opened, without the old referring site', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://www.google.com/')
    const view = openPage('/')
    await waitFor(() => expect(report.requests).toHaveLength(1))
    const first = visitCookie()?.[1]

    vi.setSystemTime(START.getTime() + 31 * MINUTE)
    moveTo(view, '/trips')
    await waitFor(() => expect(report.requests).toHaveLength(2))

    const [opening, later] = await bodies(report.requests)
    expect(opening).toMatchObject({ path: '/', referrer: 'https://www.google.com' })
    expect(later).toEqual({ visitId: visitCookie()?.[1], path: '/trips' })
    expect(later.visitId).not.toBe(first)
  })

  it('reports nothing and keeps no cookie on /admin and /status (Q2 B)', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)

    const view = openPage('/admin/leads')
    moveTo(view, '/status')
    await settle()

    expect(report.requests).toHaveLength(0)
    expect(visitCookie()).toBeNull()
  })
})

describe('useVisitReport never breaks the page (spec M7-08 AC-9)', () => {
  it.each([
    ['a server error', () => HttpResponse.json({ statusCode: 500, message: 'Boom', errors: [] }, { status: 500 })],
    [
      'too many reports',
      () => HttpResponse.json({ statusCode: 429, message: 'Slow down', errors: [] }, { status: 429 }),
    ],
    ['no network', () => HttpResponse.error()],
  ])('stays silent on %s and does not try again', async (_, answer) => {
    const consoleError = vi.spyOn(console, 'error')
    const report = reportVisitHandler(answer)
    server.use(report.handler)

    const view = openPage('/')
    await waitFor(() => expect(report.requests).toHaveLength(1))
    moveTo(view, '/trips')
    await settle()

    expect(report.requests).toHaveLength(1)
    expect(consoleError).not.toHaveBeenCalled()
  })
})
