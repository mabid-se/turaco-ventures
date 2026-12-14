import { PUBLIC_SENTRY_DSN, PUBLIC_VERCEL_ENV } from '@/lib/constants'
import { startBrowserReporting } from '@/lib/error-reporting'

// Browser error reporting (spec M7-03). Without NEXT_PUBLIC_SENTRY_DSN nothing is sent (AC-1). The SDK loads after the
// page shows, and errors from before it loads are kept and sent then (spec M7-12 AC-4, AC-5).
startBrowserReporting({ dsn: PUBLIC_SENTRY_DSN, environment: PUBLIC_VERCEL_ENV })
