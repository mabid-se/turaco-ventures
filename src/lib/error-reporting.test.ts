import * as Sentry from '@sentry/nextjs'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'

import { apiClient } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'
import { apiRequest } from '@/lib/api/request'
import { apiUrl } from '@/test/handlers/api-url'
import { server } from '@/test/msw/server'
import { startErrorReporting } from '@/test/sentry'
import { reportError, scrubUrl } from './error-reporting'

const TRIP_PATH = '/api/v1/admin/trips/trip-42'

/** A real failed API call, so the error carries what apiRequest records. */
async function failedTripCall(response: Response) {
  server.use(http.get(apiUrl(TRIP_PATH), () => response))
  return apiRequest(() => apiClient.GET('/api/v1/admin/trips/{id}', { params: { path: { id: 'trip-42' } } })).catch(
    (caught: unknown) => caught,
  )
}

const apiBody = (statusCode: number) => ({ statusCode, message: 'Refused', errors: [] })

describe('error reporting (spec M7-03)', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
    window.history.replaceState({}, '', '/')
  })

  it('sends nothing without a DSN (AC-1)', async () => {
    reporting = startErrorReporting({ withoutDsn: true })

    reportError(new Error('Boom'))

    expect(await reporting.envelopeCount()).toBe(0)
  })

  it('sends a page error once, tagged with the environment (AC-2)', async () => {
    reporting = startErrorReporting()
    const error = new Error('Boom')

    reportError(error)
    reportError(error)

    const events = await reporting.sentEvents()
    expect(events).toHaveLength(1)
    expect(events[0].environment).toBe('preview')
    expect(events[0].exception?.values?.[0]).toMatchObject({ type: 'Error', value: 'Boom' })
  })

  it('reports a 5xx with the status, method, path pattern and request id (AC-3, AC-5)', async () => {
    reporting = startErrorReporting()
    const error = await failedTripCall(
      HttpResponse.json(apiBody(503), { status: 503, headers: { 'x-request-id': 'req-123' } }),
    )

    reportError(error)

    const [event] = await reporting.sentEvents()
    expect(event.tags).toMatchObject({
      api_status: '503',
      api_route: 'GET /api/v1/admin/trips/{id}',
      request_id: 'req-123',
    })
  })

  it('reports a body that is not the API error shape, without a request id when none came (AC-3, AC-5)', async () => {
    reporting = startErrorReporting()
    const error = await failedTripCall(HttpResponse.html('<html>Not found</html>', { status: 404 }))

    reportError(error)

    const [event] = await reporting.sentEvents()
    expect(event.tags).toMatchObject({ api_status: '404', api_route: 'GET /api/v1/admin/trips/{id}' })
    expect(event.tags).not.toHaveProperty('request_id')
  })

  it.each([400, 401, 403, 404, 409, 429])('skips an API answer %i the screen handles (AC-4)', async (status) => {
    reporting = startErrorReporting()
    const error = await failedTripCall(HttpResponse.json(apiBody(status), { status }))

    reportError(error)

    expect(await reporting.sentEvents()).toEqual([])
  })

  it('skips a call that never reached the server (AC-4)', async () => {
    reporting = startErrorReporting()
    const error = await failedTripCall(HttpResponse.error())

    expect(error).toBeInstanceOf(ApiError)
    reportError(error)

    expect(await reporting.sentEvents()).toEqual([])
  })

  it('keeps no query string, cookies, headers, body or user, and masks share tokens (AC-6)', async () => {
    reporting = startErrorReporting()
    window.history.replaceState({}, '', '/q/abc123?phone=03001234567')
    document.cookie = 'better-auth.session_token=secret'
    Sentry.setUser({ id: 'user-1', email: 'sara@example.com' })
    Sentry.addBreadcrumb({ category: 'fetch', data: { method: 'GET', url: '/api/v1/public/quotes/abc123?x=1' } })
    Sentry.addBreadcrumb({ category: 'navigation', data: { from: '/admin/staff?search=0300', to: '/q/abc123' } })

    reportError(new Error('Boom'))

    const [event] = await reporting.sentEvents()
    expect(event.request?.url).toBe('http://localhost:3000/q/[token]')
    expect(event.request).not.toHaveProperty('query_string')
    expect(event.request).not.toHaveProperty('cookies')
    expect(event.request).not.toHaveProperty('headers')
    expect(event.request).not.toHaveProperty('data')
    expect(event).not.toHaveProperty('user')
    expect(JSON.stringify(event)).not.toMatch(/abc123|0300|sara@example\.com|secret/)
    Sentry.setUser(null)
  })
})

describe('scrubUrl (spec M7-03 AC-6)', () => {
  it.each([
    ['/q/abc123', '/q/[token]'],
    ['/q/abc123?utm_source=whatsapp#top', '/q/[token]'],
    ['https://turaco.pk/trips/hunza?ref=ad', 'https://turaco.pk/trips/hunza'],
    ['/api/v1/public/quotes/abc123', '/api/v1/public/quotes/{token}'],
    ['/api/v1/public/staff-invites/xyz789/accept', '/api/v1/public/staff-invites/{token}/accept'],
    ['/accept-invite?token=xyz789', '/accept-invite'],
    ['/admin/trips/trip-42', '/admin/trips/trip-42'],
  ])('turns %s into %s', (url, expected) => {
    expect(scrubUrl(url)).toBe(expected)
  })
})
