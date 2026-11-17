'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import ResultCard from '@/app/(auth)/_components/ResultCard'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import PasswordField from '@/app/_components/shared/form/PasswordField'
import { Button } from '@/app/_components/ui/button'
import { useResetPassword } from '@/hooks/use-password-reset'
import { FORGOT_PASSWORD_PAGE_LINK, LOGIN_PAGE_LINK } from '@/lib/auth'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import Link from 'next/link'

const LINK = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4'

/** No token, Better Auth's `error=INVALID_TOKEN`, or a token the API refused (spec M2-01 AC-7). */
/** `isPage`: the card is the whole page (no token), so it is the h1 and does not take focus. */
const ExpiredLink = ({ isPage = false }: { isPage?: boolean }) => (
  <ResultCard
    tone="warning"
    icon={TriangleAlert}
    title="This link has expired or was already used"
    level={isPage ? 'h1' : 'h2'}
    takeFocus={!isPage}
  >
    <p className="mt-3 text-muted-foreground">
      A reset link works once, for one hour. Ask for a new one and use it soon after it arrives.
    </p>
    <Button asChild size="lg" className="mt-6 w-full">
      <Link href={FORGOT_PASSWORD_PAGE_LINK}>Send me a new link</Link>
    </Button>
    <p className="mt-6 text-center text-sm">
      <Link href={LOGIN_PAGE_LINK} className={LINK}>
        Back to sign in
      </Link>
    </p>
  </ResultCard>
)

const ResetForm = ({ token }: { token: string }) => {
  const reset = useResetPassword(token)

  if (reset.isExpired) return <ExpiredLink />
  if (reset.isChanged) {
    return (
      <ResultCard tone="success" icon={CircleCheck} title="Password changed">
        <p className="mt-3 text-muted-foreground">You can now sign in with your new password.</p>
        <p className="mt-3 text-sm text-muted-foreground">For your safety, we signed you out on your other devices.</p>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link href={LOGIN_PAGE_LINK}>Sign in</Link>
        </Button>
      </ResultCard>
    )
  }

  return (
    <>
      <h1 className="text-h2">Choose a new password</h1>
      <p className="mt-2 text-muted-foreground">You sign in with it from now on.</p>
      <form noValidate onSubmit={reset.submit} className="mt-6">
        <FailureAlert failure={reset.failure} tooMany={TOO_MANY.attempts} onTryAgain={reset.tryAgain} />
        <PasswordField
          label="New password"
          autoComplete="new-password"
          description="At least 8 characters."
          required
          error={reset.form.formState.errors.newPassword?.message}
          {...reset.form.register('newPassword')}
        />
        <div className="mt-6">
          <SubmitButton isBusy={reset.isBusy} label="Save new password" busyLabel="Saving…" />
        </div>
      </form>
    </>
  )
}

/** Set a new password from the email link (spec M2-01 AC-7, mockup m2-04). */
const ResetPasswordForm = ({ token }: { token: string | null }) => {
  if (!token) return <ExpiredLink isPage />
  return <ResetForm token={token} />
}

export default ResetPasswordForm
