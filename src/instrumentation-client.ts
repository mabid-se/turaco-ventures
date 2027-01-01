import { PUBLIC_SENTRY_DSN, PUBLIC_VERCEL_ENV } from '@/lib/constants'
import { startBrowserReporting } from '@/lib/error-reporting'

// Spec M9-08 AC-9: zod tries to build code from text for speed. The script rule refuses that and the browser prints it,
// so zod is told not to try. Set before zod loads, without importing it (spec M7-12).
const shared = globalThis as { __zod_globalConfig?: { jitless?: boolean } }
shared.__zod_globalConfig ??= {}
shared.__zod_globalConfig.jitless = true

// Browser error reporting (spec M7-03). Without NEXT_PUBLIC_SENTRY_DSN nothing is sent (AC-1). The SDK loads after the
// page shows, and errors from before it loads are kept and sent then (spec M7-12 AC-4, AC-5).
startBrowserReporting({ dsn: PUBLIC_SENTRY_DSN, environment: PUBLIC_VERCEL_ENV })
