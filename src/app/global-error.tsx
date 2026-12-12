'use client'

import ErrorScreen from '@/app/_components/shared/ErrorScreen'
import { SITE_NAME } from '@/lib/constants'
import { reportError } from '@/lib/error-reporting'
import { barlow, fraunces } from '@/lib/fonts'
import { cn } from '@/lib/utils'
import { useEffect } from 'react'
import './globals.css'

type GlobalErrorProps = { error: unknown; retry: () => void }

/**
 * The fallback when the root layout itself fails (spec M7-04 AC-5): it replaces the layout, so it draws its own
 * <html> with the brand fonts and styles and the AC-4 message. Client components cannot export metadata, so the tab
 * title is a React <title>. The error is reported once (spec M7-03 AC-2).
 */
const GlobalError = ({ error, retry }: GlobalErrorProps) => {
  useEffect(() => reportError(error), [error])

  return (
    <html lang="en" className={cn(barlow.variable, fraunces.variable)}>
      <body>
        <title>{`Something went wrong | ${SITE_NAME}`}</title>
        <ErrorScreen onRetry={retry} />
      </body>
    </html>
  )
}

export default GlobalError
