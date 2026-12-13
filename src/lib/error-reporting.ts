import type { Breadcrumb, ErrorEvent, EventHint } from '@sentry/nextjs'
import type * as SentrySdk from '@sentry/nextjs'

import { ApiError } from '@/lib/api/errors'
import { afterPageLoad } from '@/lib/utils'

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

/** Errors kept while Sentry loads (spec M7-12 AC-5, Q1 A): at most this many, in memory only. */
export const EARLY_ERROR_LIMIT = 10

type Reporter = Pick<typeof SentrySdk, 'captureException'>
let reporter: Reporter | null = null
let earlyErrors: unknown[] = []

/**
 * Sends one error through the rules above. The SDK sends an error object only once, however often it is passed. Until
 * the SDK has started, the first 10 errors wait in memory (spec M7-12 AC-5).
 */
export const reportError = (error: unknown) => {
  if (reporter) reporter.captureException(error)
  else if (earlyErrors.length < EARLY_ERROR_LIMIT) earlyErrors.push(error)
}

/** Called once the SDK has started: the waiting errors go out, then every later one directly. `null` disconnects. */
export const connectReporter = (sdk: Reporter | null) => {
  reporter = sdk
  const waiting = earlyErrors
  earlyErrors = []
  if (sdk) waiting.forEach((error) => sdk.captureException(error))
}

/** Runs `run` when the browser has nothing else to do, or after a short wait where it cannot tell. */
const whenIdle = (run: () => void) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
  else setTimeout(run, 1)
}

/**
 * Browser error reporting (spec M7-12 AC-4 to AC-6): the SDK (about 100 KB) loads after the page has loaded and the
 * browser is idle, so it never slows the first view. Page errors from before are kept (AC-5). Without a DSN nothing
 * loads; if the SDK cannot load (ad blocker, offline), the page works and the kept errors stay unsent.
 */
export function startBrowserReporting(
  setup: ReportingSetup,
  load: () => Promise<typeof SentrySdk> = () => import('@sentry/nextjs'),
) {
  if (!setup.dsn) return
  const onError = (event: globalThis.ErrorEvent) => reportError(event.error ?? event.message)
  const onRejection = (event: PromiseRejectionEvent) => reportError(event.reason)
  window.addEventListener('error', onError)
  window.addEventListener('unhandledrejection', onRejection)

  afterPageLoad(() =>
    whenIdle(async () => {
      try {
        const sdk = await load()
        // `tunnel: true` sends reports to this site, which forwards them to Sentry, so ad blockers do not drop them.
        sdk.init({ ...errorReportingOptions(setup), tunnel: true })
        window.removeEventListener('error', onError)
        window.removeEventListener('unhandledrejection', onRejection)
        connectReporter(sdk)
      } catch {
        // Blocked or offline: nothing to show, and nothing to report it with.
      }
    }),
  )
}
