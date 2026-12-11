'use client'

import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { reportError } from '@/lib/error-reporting'
import { RotateCw } from 'lucide-react'
import { useEffect } from 'react'

type DestinationErrorProps = { error: unknown; retry: () => void }

/**
 * The destination failed to load and no cached page exists (spec M1-03 AC-10). The error goes to error reporting (spec
 * M7-03 AC-2). `retry` loads the segment again (Next 16 error.js).
 */
const DestinationError = ({ error, retry }: DestinationErrorProps) => {
  useEffect(() => reportError(error), [error])

  return (
    <MessageBand
      title="We could not load this destination"
      message="Check your connection and try again. You can also ask us on WhatsApp about this place."
      action={
        <Button type="button" size="lg" onClick={() => retry()}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      }
    />
  )
}

export default DestinationError
