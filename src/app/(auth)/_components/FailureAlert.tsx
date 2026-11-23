import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import type { AuthFailure } from '@/lib/auth'
import { RefreshCw } from 'lucide-react'

/** The 429 text each page uses (spec M2-01 Error behavior, from the mockups). */
export const TOO_MANY = {
  signIn: 'Too many sign-in attempts. Please wait a few minutes, then try again.',
  requests: 'Too many requests. Please wait a few minutes, then try again.',
  invite: 'Too many attempts. Please wait an hour, then try again.',
  attempts: 'Too many attempts. Please wait a few minutes, then try again.',
} as const

const MESSAGES: Partial<Record<AuthFailure, string>> = {
  'invalid-credentials': 'Invalid email or password',
  deactivated: 'This account has been deactivated. If you think this is a mistake, message us on',
  // After Google or Facebook (spec M2-02 Error behavior).
  'social-cancelled': 'Google or Facebook sign-in was cancelled. Try again, or sign in with your email.',
  'account-not-linked': 'This email already has an account. Sign in with your email and password.',
  'no-email': 'Facebook did not share your email address. Please sign in with your email instead.',
  'social-expired': 'That sign-in took too long. Please try again.',
  unknown: 'Something went wrong. Please try again.',
}

type FailureAlertProps = {
  failure: AuthFailure | null
  tooMany: string
  /** "Try again" after the server could not be reached; it repeats the last request. */
  onTryAgain?: () => void
}

/**
 * The alert above an auth form for a failed request (spec M2-01 AC-3, Error behavior). Failures a page shows in its
 * own way (unverified email, expired link, duplicate account) render nothing here.
 */
const FailureAlert = ({ failure, tooMany, onTryAgain }: FailureAlertProps) => {
  if (failure === 'unreachable') {
    return (
      <div className="mb-5">
        <FormAlert>We could not reach the server. Please try again in a minute.</FormAlert>
        {onTryAgain && (
          <Button type="button" variant="outline" className="mt-3" onClick={onTryAgain}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        )}
      </div>
    )
  }
  if (failure === 'rate-limited') return <FormAlert className="mb-5">{tooMany}</FormAlert>
  const message = failure && MESSAGES[failure]
  if (!message) return null
  return (
    <FormAlert className="mb-5" withWhatsApp={failure === 'deactivated'}>
      {message}
    </FormAlert>
  )
}

export default FailureAlert
