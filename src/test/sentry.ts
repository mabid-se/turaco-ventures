import * as Sentry from '@sentry/nextjs'
import { http, HttpResponse } from 'msw'

import { connectReporter, errorReportingOptions } from '@/lib/error-reporting'
import { server } from './msw/server'

/** A made-up Sentry address: MSW answers its ingest URL, so no test reaches Sentry (spec M7-03). */
export const TEST_DSN = 'https://public@o1.ingest.sentry.io/2'

/** The parts of a Sentry error event the tests read. */
export type SentEvent = {
  environment?: string
  tags?: Record<string, string>
  user?: unknown
  transaction?: string
  request?: { url?: string; query_string?: unknown; cookies?: unknown; headers?: unknown; data?: unknown }
  breadcrumbs?: Array<{ category?: string; data?: Record<string, unknown> }>
  exception?: { values?: Array<{ type?: string; value?: string }> }
}

/** An envelope is newline-separated JSON: one header, then item header and payload pairs. Only events count here. */
function eventsIn(envelope: string): SentEvent[] {
  const [, ...lines] = envelope.split('\n').filter(Boolean)
  const events: SentEvent[] = []
  for (let index = 0; index < lines.length; index += 2) {
    const itemHeader = JSON.parse(lines[index]) as { type?: string }
    if (itemHeader.type === 'event') events.push(JSON.parse(lines[index + 1]) as SentEvent)
  }
  return events
}

/**
 * Starts the real Sentry SDK with the app's options and records every envelope it sends, straight to Sentry or through
 * the site's own tunnel path (`tunnel: true`). Call `stop` after each test. `withoutDsn` starts it the way local runs,
 * tests and CI do (spec M7-03 AC-1). `startSdk: false` only records, for code that starts the SDK itself (spec M7-12).
 */
export function startErrorReporting({ withoutDsn = false, startSdk = true } = {}) {
  const dsn = withoutDsn ? undefined : TEST_DSN
  const envelopes: string[] = []
  server.use(
    http.post('https://o1.ingest.sentry.io/api/2/envelope/', async ({ request }) => {
      envelopes.push(await request.text())
      return HttpResponse.json({})
    }),
    http.post(`${window.location.origin}/*`, async ({ request }) => {
      if (request.headers.get('content-type') !== 'application/x-sentry-envelope') return undefined
      envelopes.push(await request.text())
      return HttpResponse.json({})
    }),
  )
  if (startSdk) {
    Sentry.init(errorReportingOptions({ dsn, environment: 'preview' }))
    connectReporter(Sentry)
  }

  return {
    /** Every request the SDK made, events or not. */
    envelopeCount: async () => {
      await Sentry.flush(2000)
      return envelopes.length
    },
    sentEvents: async () => {
      await Sentry.flush(2000)
      return envelopes.flatMap(eventsIn)
    },
    stop: async () => {
      connectReporter(null)
      await Sentry.close()
    },
  }
}
