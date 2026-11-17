'use client'

import { Button } from '@/app/_components/ui/button'
import { useResendVerification } from '@/hooks/use-resend-verification'
import { CircleCheck, LoaderCircle, Mail } from 'lucide-react'

import FailureAlert, { TOO_MANY } from './FailureAlert'

type ResendLinkProps = { email: string; next: string | null; label?: string }

/**
 * Sends the verification link again (spec M2-01 AC-3, AC-4): the button, "Sending…", then "We sent a new link" for
 * 30 seconds before the button comes back. Used by the not-verified notice and "Check your email".
 */
const ResendLink = ({ email, next, label = 'Send the link again' }: ResendLinkProps) => {
  const { status, failure, send } = useResendVerification(next)

  return (
    <div className="mt-3">
      <FailureAlert failure={failure} tooMany={TOO_MANY.attempts} />
      {status === 'idle' && (
        <Button type="button" variant="outline" onClick={() => void send(email)}>
          <Mail aria-hidden="true" />
          {label}
        </Button>
      )}
      {status === 'sending' && (
        <Button type="button" variant="outline" aria-disabled="true" aria-busy="true">
          <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Sending…
        </Button>
      )}
      <p role="status" className="flex items-center gap-2 font-semibold text-success empty:hidden">
        {status === 'sent' && (
          <>
            <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
            We sent a new link. It works for one hour.
          </>
        )}
      </p>
    </div>
  )
}

export default ResendLink
