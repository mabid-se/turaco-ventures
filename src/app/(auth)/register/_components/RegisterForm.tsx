'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import SocialButtons from '@/app/(auth)/_components/SocialButtons'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import CheckEmail from '@/app/(auth)/register/_components/CheckEmail'
import FormAlert from '@/app/_components/shared/FormAlert'
import PasswordField from '@/app/_components/shared/form/PasswordField'
import TextField from '@/app/_components/shared/form/TextField'
import { useSignUp } from '@/hooks/use-sign-up'
import { FORGOT_PASSWORD_PAGE_LINK, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { PRIVACY_PAGE_LINK, TERMS_PAGE_LINK } from '@/lib/constants'
import Link from 'next/link'

const LINK = 'font-semibold text-foreground underline underline-offset-4'

/** Create a customer account (spec M2-01 AC-4, mockup m2-02); staff join through an invite instead. */
const RegisterForm = ({ next }: { next: string | null }) => {
  const signUp = useSignUp(next)
  const { errors } = signUp.form.formState
  const loginLink = withNext(LOGIN_PAGE_LINK, next)

  if (signUp.sentTo) return <CheckEmail email={signUp.sentTo} next={next} />

  return (
    <>
      <h1 className="text-h2">Create your account</h1>
      <p className="mt-2 text-muted-foreground">For customers. Turaco staff join through the invite in their email.</p>
      <SocialButtons verb="Sign up" next={next} />
      <form noValidate onSubmit={signUp.submit} className="mt-6">
        {Object.keys(errors).length > 0 && <FormAlert className="mb-5">Please check the marked fields.</FormAlert>}
        {/* A fallback only: with email verification on, the API answers a duplicate sign-up with 200 (Q5). */}
        {signUp.failure === 'duplicate' && (
          <FormAlert className="mb-5">
            An account with this email already exists.{' '}
            <Link href={loginLink} className="font-semibold underline underline-offset-4">
              Sign in
            </Link>{' '}
            or{' '}
            <Link href={FORGOT_PASSWORD_PAGE_LINK} className="font-semibold underline underline-offset-4">
              reset your password
            </Link>
          </FormAlert>
        )}
        <FailureAlert failure={signUp.failure} tooMany={TOO_MANY.attempts} onTryAgain={signUp.tryAgain} />
        <div className="grid gap-5">
          <TextField
            label="Your name"
            autoComplete="name"
            required
            error={errors.name?.message}
            {...signUp.form.register('name')}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            error={errors.email?.message}
            {...signUp.form.register('email')}
          />
          <PasswordField
            label="Password"
            autoComplete="new-password"
            description="At least 8 characters."
            required
            error={errors.password?.message}
            {...signUp.form.register('password')}
          />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          By creating an account you agree to our{' '}
          <Link href={TERMS_PAGE_LINK} className={LINK}>
            terms
          </Link>{' '}
          and{' '}
          <Link href={PRIVACY_PAGE_LINK} className={LINK}>
            privacy policy
          </Link>
          .
        </p>
        <div className="mt-5">
          <SubmitButton isBusy={signUp.isBusy} label="Create account" busyLabel="Creating your account…" />
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={loginLink} className={`${LINK} inline-flex min-h-11 items-center`}>
          Sign in
        </Link>
      </p>
    </>
  )
}

export default RegisterForm
