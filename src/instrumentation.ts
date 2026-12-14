import * as Sentry from '@sentry/nextjs'

import { env } from '@/env'
import { connectReporter, errorReportingOptions } from '@/lib/error-reporting'

/**
 * Server error reporting (spec M7-03). Only the Node.js runtime runs this app (the proxy included), so the edge runtime
 * gets no setup. The tunnel integration answers the browser's reports and forwards them to Sentry (AC-7).
 */
export function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const options = errorReportingOptions({ dsn: env.NEXT_PUBLIC_SENTRY_DSN, environment: env.NEXT_PUBLIC_VERCEL_ENV })
  Sentry.init({
    ...options,
    integrations: (defaults) => [...options.integrations(defaults), Sentry.serveTunnelIntegration()],
  })
  connectReporter(Sentry)
}

// Errors from server components, route handlers and the proxy go through the same rules (AC-2).
export const onRequestError = Sentry.captureRequestError
