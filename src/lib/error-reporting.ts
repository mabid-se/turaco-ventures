import * as Sentry from '@sentry/nextjs'
import type { Breadcrumb, ErrorEvent, EventHint } from '@sentry/nextjs'

import { ApiError } from '@/lib/api/errors'

/**
 * What the website sends to Sentry and what it leaves out (spec M7-03). The browser and server setups both use
 * `errorReportingOptions`, so every report passes `prepareEvent`: the boundaries, the query client and server errors.
 */

type ReportingSetup = { dsn: string | undefined; environment: string | undefined }

/** Path parts that are secrets (share and invite tokens), replaced before anything leaves the site (AC-6). */
const SECRET_PATHS: Array<[RegExp, string]> = [
  [/^\/q\/[^/]+/, '/q/[token]'],
  [/\/public\/quotes\/[^/]+/, '/public/quotes/{token}'],
  [/\/public\/staff-invites\/[^/]+/, '/public/staff-invites/{token}'],
]

const BREADCRUMB_URL_KEYS = ['url', 'from', 'to']

/** A URL without its query string or hash, and with share and invite tokens masked. Relative URLs stay relative. */
export const scrubUrl = (url: string) => {
  const parsed = new URL(url, 'http://relative.invalid')
  const path = SECRET_PATHS.reduce((current, [pattern, mask]) => current.replace(pattern, mask), parsed.pathname)
  if (!/^[a-z][a-z+.-]*:\/\//i.test(url)) return path
  return `${parsed.origin}${path}`
}

/**
 * Network failures and answers the screen handles (400, 401, 403, 404, 409, 429 and other API-shaped 4xx) are not
 * reported (AC-4); a 5xx or a body that is not the API's error shape is (AC-3). Any other error is a bug: reported.
 */
export const shouldReportError = (error: unknown) => {
  if (!(error instanceof ApiError)) return true
  if (error.kind === 'network') return false
  return error.status >= 500 || !error.fromApi
}

const scrubBreadcrumb = (breadcrumb: Breadcrumb): Breadcrumb => {
  if (!breadcrumb.data) return breadcrumb
  const data = { ...breadcrumb.data }
  for (const key of BREADCRUMB_URL_KEYS) {
    if (typeof data[key] === 'string') data[key] = scrubUrl(data[key])
  }
  return { ...breadcrumb, data }
}

/** Sentry's `beforeSend`: drops what AC-4 skips, strips personal data (AC-6) and tags API failures (AC-3, AC-5). */
export const prepareEvent = (event: ErrorEvent, hint: EventHint): ErrorEvent | null => {
  const error = hint.originalException
  if (!shouldReportError(error)) return null

  const { request } = event
  const prepared: ErrorEvent = {
    ...event,
    breadcrumbs: event.breadcrumbs?.filter((crumb) => crumb.category !== 'console').map(scrubBreadcrumb),
  }
  delete prepared.user
  delete prepared.request
  if (request) prepared.request = { method: request.method, url: request.url && scrubUrl(request.url) }
  if (event.transaction?.startsWith('/')) prepared.transaction = scrubUrl(event.transaction)
  if (error instanceof ApiError) {
    prepared.tags = {
      ...event.tags,
      api_status: String(error.status),
      api_route: error.route,
      request_id: error.requestId,
    }
  }
  return prepared
}

/** The Sentry options both runtimes share. Without a DSN (local, tests, CI) the SDK sends nothing (AC-1). */
export const errorReportingOptions = ({ dsn, environment }: ReportingSetup) => ({
  dsn,
  enabled: Boolean(dsn),
  environment: environment ?? 'development',
  // Sentry 11 collects cookies, headers, bodies, query strings and user details unless told not to (AC-6).
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
    databaseQueryData: false,
    genAI: { inputs: false, outputs: false },
  },
  // Session counting is usage tracking; the site promises no analytics (Q2 B).
  integrations: <Integration extends { name: string }>(defaults: Integration[]) =>
    defaults.filter((integration) => integration.name !== 'BrowserSession'),
  beforeSend: prepareEvent,
})

/** Sends one error through the rules above. The SDK sends an error object only once, however often it is passed. */
export const reportError = (error: unknown) => {
  Sentry.captureException(error)
}
