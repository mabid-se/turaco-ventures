'use client'

import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { reportError } from '@/lib/error-reporting'
import { RotateCw } from 'lucide-react'
import { useEffect } from 'react'

type QuoteErrorProps = { error: unknown; retry: () => void }

/**
 * The API failed or could not be reached (spec M4-06 AC-7). The error goes to error reporting (spec M7-03 AC-2).
 * `retry` loads the segment again (Next 16 error.js).
 */
const QuoteError = ({ error, retry }: QuoteErrorProps) => {
  useEffect(() => reportError(error), [error])

  return (
    <MessageBand
      title="We could not load your quotation"
      message="Check your connection and try again."
      action={
        <Button type="button" size="lg" onClick={() => retry()}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      }
    />
  )
}

export default QuoteError
