import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { reportVisitHandler } from '@/test/handlers/visits'
import { server } from '@/test/msw/server'

import { chooseConsent, closeConsent, openConsent, useConsent } from './use-consent'
import { useVisitReport } from './use-visit-report'

const MINUTE = 60_000
const START = new Date('2026-12-14T09:00:00.000Z')

const visitCookie = () => document.cookie.match(/turaco_visit=([^.;]+)\.(\d+)/)
const clearCookies = () => {
  for (const name of ['turaco_region', 'turaco_consent', 'turaco_visit'])
    document.cookie = `${name}=; Max-Age=0; Path=/`
}
const bodies = (requests: Request[]) => Promise.all(requests.map((request) => request.clone().json()))

/** Opens `url` in this tab with the visit reporter on its page; `rerender` moves to the next page. */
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
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(START)
  clearCookies()
})
afterEach(() => {
  act(() => closeConsent())
  vi.useRealTimers()
  clearCookies()
  window.history.replaceState(null, '', '/')
})

describe('useConsent (spec M7-10 AC-1, AC-5, AC-6)', () => {
  it('opens for a region visitor until they choose, and keeps the choice in a cookie', () => {
    document.cookie = 'turaco_region=1; Path=/'
    const { result } = renderHook(() => useConsent())
    expect(result.current).toEqual({ state: 'ask', open: true, reopened: false })

    act(() => chooseConsent('yes'))

    expect(result.current).toEqual({ state: 'yes', open: false, reopened: false })
    expect(document.cookie).toContain('turaco_consent=yes')
  })

  it('opens from Privacy choices for anyone and closes without a change', () => {
    const { result } = renderHook(() => useConsent())
    expect(result.current.open).toBe(false)

    act(() => openConsent())
    expect(result.current).toEqual({ state: 'none', open: true, reopened: true })
    act(() => closeConsent())

    expect(result.current).toEqual({ state: 'none', open: false, reopened: false })
  })
})

describe('useVisitReport waits for the privacy choice (spec M7-10 AC-2 to AC-4, AC-7)', () => {
  const REGION = 'turaco_region=1; Path=/'

  it('reports nothing and keeps no visit cookie before a region visitor chooses (AC-2)', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    document.cookie = REGION

    const view = openPage('/trips')
    moveTo(view, '/hotels')
    await settle()

    expect(report.requests).toHaveLength(0)
    expect(visitCookie()).toBeNull()
  })

  it('reports the current page once after Allow (AC-3)', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    document.cookie = REGION
    openPage('/trips/hunza-valley?utm_source=facebook')
    await settle()

    act(() => chooseConsent('yes'))

    await waitFor(() => expect(report.requests).toHaveLength(1))
    const [body] = await bodies(report.requests)
    expect(body).toMatchObject({ path: '/trips/hunza-valley', utmSource: 'facebook', visitId: visitCookie()?.[1] })
    await settle()
    expect(report.requests).toHaveLength(1)
  })

  it('stops counting after No thanks, from any country, and drops the visit cookie (AC-4, AC-7)', async () => {
    const report = reportVisitHandler()
    server.use(report.handler)
    const view = openPage('/trips')
    await waitFor(() => expect(report.requests).toHaveLength(1))

    act(() => chooseConsent('no'))
    expect(visitCookie()).toBeNull()
    vi.setSystemTime(START.getTime() + 31 * MINUTE)
    moveTo(view, '/hotels')
    await settle()

    expect(report.requests).toHaveLength(1)
    expect(visitCookie()).toBeNull()
  })
})
