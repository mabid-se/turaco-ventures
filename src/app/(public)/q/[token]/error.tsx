'use client'

import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { RotateCw } from 'lucide-react'

type QuoteErrorProps = { error: unknown; retry: () => void }

/**
 * The API failed or could not be reached (spec M4-06 AC-7). The server already logged the operation and status, so
 * nothing is logged here. `retry` loads the segment again (Next 16 error.js).
 */
const QuoteError = ({ retry }: QuoteErrorProps) => (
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

export default QuoteError
