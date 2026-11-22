'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import SocialButtons from '@/app/(auth)/_components/SocialButtons'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import NotVerifiedNotice from '@/app/(auth)/login/_components/NotVerifiedNotice'
import FormAlert from '@/app/_components/shared/FormAlert'
import CheckboxField from '@/app/_components/shared/form/CheckboxField'
import PasswordField from '@/app/_components/shared/form/PasswordField'
import TextField from '@/app/_components/shared/form/TextField'
import { useSignIn } from '@/hooks/use-sign-in'
import { FORGOT_PASSWORD_PAGE_LINK, REGISTER_PAGE_LINK, withNext } from '@/lib/auth'
import Link from 'next/link'
import { useWatch } from 'react-hook-form'

const LINK = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4'

type LoginFormProps = { next: string | null; socialError?: string | null }

/** Sign in for customers and staff (spec M2-01 AC-2, AC-3, mockup m2-01), with Google and Facebook (spec M2-02). */
const LoginForm = ({ next, socialError = null }: LoginFormProps) => {
  const signIn = useSignIn(next)
  const { errors } = signIn.form.formState
  const email = useWatch({ control: signIn.form.control, name: 'email' })

  return (
    <>
      <h1 className="text-h2">Sign in</h1>
      <p className="mt-2 text-muted-foreground">Welcome back to Turaco Ventures.</p>
      <SocialButtons verb="Continue" next={next} returnError={socialError} />
      <form noValidate onSubmit={signIn.submit} className="mt-6">
        {Object.keys(errors).length > 0 && <FormAlert className="mb-5">Please check the marked fields.</FormAlert>}
        {signIn.failure === 'unverified' && <NotVerifiedNotice email={email} next={next} />}
        <FailureAlert failure={signIn.failure} tooMany={TOO_MANY.signIn} onTryAgain={signIn.tryAgain} />
        <div className="grid gap-5">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            error={errors.email?.message}
            {...signIn.form.register('email')}
          />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            required
            error={errors.password?.message}
            labelAside={
              <Link href={FORGOT_PASSWORD_PAGE_LINK} className={`${LINK} text-sm`}>
                Forgot password?
              </Link>
            }
            {...signIn.form.register('password')}
          />
        </div>
        <div className="mt-4">
          <CheckboxField label="Keep me signed in" {...signIn.form.register('rememberMe')} />
        </div>
        <div className="mt-5">
          <SubmitButton isBusy={signIn.isBusy} label="Sign in" busyLabel="Signing in…" />
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link href={withNext(REGISTER_PAGE_LINK, next)} className={`${LINK} text-foreground`}>
          Create an account
        </Link>
      </p>
    </>
  )
}

export default LoginForm
