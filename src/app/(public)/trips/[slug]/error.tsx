'use client'

import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { RotateCw } from 'lucide-react'

type TripErrorProps = { error: unknown; retry: () => void }

/**
 * The trip failed to load and no cached page exists (spec M1-04 AC-9). The server already logged the operation and
 * status, so nothing is logged here. `retry` loads the segment again (Next 16 error.js).
 */
const TripError = ({ retry }: TripErrorProps) => (
  <MessageBand
    title="We could not load this trip"
    message="Check your connection and try again. You can also ask us on WhatsApp about this trip."
    action={
      <Button type="button" size="lg" onClick={() => retry()}>
        <RotateCw aria-hidden="true" />
        Try again
      </Button>
    }
  />
)

export default TripError
