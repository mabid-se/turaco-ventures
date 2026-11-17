'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import ResultCard from '@/app/(auth)/_components/ResultCard'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import TextField from '@/app/_components/shared/form/TextField'
import { useForgotPassword } from '@/hooks/use-password-reset'
import { LOGIN_PAGE_LINK } from '@/lib/auth'
import { Clock, MailCheck } from 'lucide-react'
import Link from 'next/link'

const BackToSignIn = () => (
  <p className="mt-6 text-center text-sm">
    <Link
      href={LOGIN_PAGE_LINK}
      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
    >
      Back to sign in
    </Link>
  </p>
)

/** Ask for a reset link (spec M2-01 AC-7, mockup m2-03); the sent text never says whether the account exists. */
const ForgotPasswordForm = () => {
  const forgot = useForgotPassword()

  if (forgot.isSent) {
    return (
      <>
        <ResultCard tone="success" icon={MailCheck} title="Check your email">
          <p className="mt-3 text-muted-foreground">
            If an account exists for this email, we sent a link to reset your password.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            The link works for one hour.
          </p>
          <p className="mt-5 text-sm text-muted-foreground">Nothing yet? Check your spam folder, or try again.</p>
        </ResultCard>
        <BackToSignIn />
      </>
    )
  }

  return (
    <>
      <h1 className="text-h2">Forgot your password?</h1>
      <p className="mt-2 text-muted-foreground">
        Enter the email you signed up with. We will send you a link to choose a new password.
      </p>
      <form noValidate onSubmit={forgot.submit} className="mt-6">
        <FailureAlert failure={forgot.failure} tooMany={TOO_MANY.requests} onTryAgain={forgot.tryAgain} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
          error={forgot.form.formState.errors.email?.message}
          {...forgot.form.register('email')}
        />
        <div className="mt-6">
          <SubmitButton isBusy={forgot.isBusy} label="Send reset link" busyLabel="Sending…" />
        </div>
      </form>
      <BackToSignIn />
    </>
  )
}

export default ForgotPasswordForm
