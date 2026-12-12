'use client'

import ErrorScreen from '@/app/_components/shared/ErrorScreen'
import { reportError } from '@/lib/error-reporting'
import { useEffect } from 'react'

type AppErrorProps = { error: unknown; retry: () => void }

/**
 * The error page for any page without its own (spec M7-04 AC-4; M2-03 Error behavior): a page that failed while
 * loading, or `GET /me` failing behind `/admin`, `/account` or `/403`. The error goes to error reporting (spec M7-03
 * AC-2), which drops what the screens handle; `retry` renders the segment again (Next 16 error.js). Never a sign-out,
 * so a slow API does not cause a login loop.
 */
const AppError = ({ error, retry }: AppErrorProps) => {
  useEffect(() => reportError(error), [error])

  return <ErrorScreen onRetry={retry} />
}

export default AppError
