'use client'

import DestinationMessage from '@/app/(public)/destinations/[slug]/_components/DestinationMessage'
import { Button } from '@/app/_components/ui/button'
import { RotateCw } from 'lucide-react'

type DestinationErrorProps = { error: unknown; retry: () => void }

/**
 * The destination failed to load and no cached page exists (spec M1-03 AC-10). The server already logged the
 * operation and status, so nothing is logged here. `retry` loads the segment again (Next 16 error.js).
 */
const DestinationError = ({ retry }: DestinationErrorProps) => (
  <DestinationMessage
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

export default DestinationError
