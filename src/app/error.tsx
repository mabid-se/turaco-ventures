'use client'

import { reportError } from '@/lib/error-reporting'
import { Button } from '@/app/_components/ui/button'
import { useEffect } from 'react'
import { RotateCw, ServerCrash } from 'lucide-react'

type AppErrorProps = { error: unknown; retry: () => void }

/**
 * The error page for any page without its own (spec M2-03 Error behavior): most often `GET /me` failing behind
 * `/admin`, `/account` or `/403`. The error goes to error reporting (spec M7-03 AC-2), which drops what the screens
 * handle; `retry` renders the segment again (Next 16 error.js). Never a sign-out, so a slow API does not cause a login loop.
 */
const AppError = ({ error, retry }: AppErrorProps) => {
  useEffect(() => reportError(error), [error])

  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-background px-4 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <ServerCrash aria-hidden="true" className="size-7" />
        </span>
        <h1 className="mt-5 text-h2">We could not reach the server</h1>
        <p className="mt-3 text-muted-foreground">Please try again in a minute.</p>
        <Button type="button" size="lg" className="mt-6" onClick={() => retry()}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    </main>
  )
}

export default AppError
