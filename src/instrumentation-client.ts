import * as Sentry from '@sentry/nextjs'

import { env } from '@/env'
import { errorReportingOptions } from '@/lib/error-reporting'

// Browser error reporting (spec M7-03). Without NEXT_PUBLIC_SENTRY_DSN nothing is sent (AC-1). `tunnel: true` sends
// reports to this site, which forwards them to Sentry, so ad blockers do not drop them (AC-7).
Sentry.init({
  ...errorReportingOptions({ dsn: env.NEXT_PUBLIC_SENTRY_DSN, environment: env.NEXT_PUBLIC_VERCEL_ENV }),
  tunnel: true,
})
