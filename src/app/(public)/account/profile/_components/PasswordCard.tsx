'use client'

import { FADE_IN } from '@/app/(public)/account/profile/_components/DetailsForm'
import FormAlert from '@/app/_components/shared/FormAlert'
import PasswordField from '@/app/_components/shared/form/PasswordField'
import { FacebookIcon, GoogleIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { type PasswordFailure, useChangePassword } from '@/hooks/use-profile'
import type { components } from '@/lib/api/generated/schema'
import { socialOnlyNotice } from '@/lib/profile'
import { CircleCheck, KeyRound, LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'

type SignInMethods = components['schemas']['MeResponseDto']['signInMethods']

/** The alert for a failed change (spec M2-07 Error behavior); a wrong password shows under its field instead. */
const FAILURE_TEXT: Record<Exclude<PasswordFailure, 'wrong-password'>, string> = {
  failed: 'We could not change your password. Check your connection and try again.',
  'rate-limited': 'Too many attempts. Please wait a few minutes, then try again.',
}

const Card = ({ children }: { children: ReactNode }) => (
  <section
    aria-labelledby="password-title"
    className={`rounded-2xl border bg-card text-card-foreground shadow-md ${FADE_IN}`}
  >
    <div className="border-b px-5 py-4 sm:px-6">
      <h2 id="password-title" className="font-sans text-lg font-semibold">
        Password
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Use at least 8 characters.</p>
    </div>
    <div className="grid gap-4 p-5 sm:p-6">{children}</div>
  </section>
)

/** Someone who signs in only with Google or Facebook has no password to change (spec M2-07 AC-10). */
const SocialOnly = ({ methods }: { methods: SignInMethods }) => {
  const notice = socialOnlyNotice(methods)
  if (!notice) return null
  const Icon = methods.includes('google') ? GoogleIcon : FacebookIcon
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4">
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">{notice.title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{notice.line}</p>
      </div>
    </div>
  )
}

/** "Password changed", and whether the other devices were signed out (spec M2-07 AC-8). */
const Changed = ({ revokedOthers }: { revokedOthers: boolean }) => (
  <div
    role="status"
    className={`flex items-start gap-3 rounded-xl border border-success/40 bg-success/10 p-4 ${FADE_IN}`}
  >
    <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
    <div>
      <p className="font-semibold">Password changed</p>
      {revokedOthers && <p className="mt-0.5 text-sm text-muted-foreground">Your other devices were signed out.</p>}
    </div>
  </div>
)

const ChangeButton = ({ isChanging }: { isChanging: boolean }) => {
  if (isChanging) {
    return (
      <Button type="button" variant="secondary" disabled aria-busy="true" className="justify-self-start">
        <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
        Changing
      </Button>
    )
  }
  return (
    <Button type="submit" variant="secondary" className="justify-self-start">
      <KeyRound aria-hidden="true" />
      Change password
    </Button>
  )
}

/** The password form (spec M2-07 AC-8, AC-9, AC-11; mockup m2-12 "Password" states). */
const PasswordForm = () => {
  const { form, isChanging, changed, failure, submit } = useChangePassword()
  const { register, formState } = form
  const alert = failure && failure !== 'wrong-password' && FAILURE_TEXT[failure]

  return (
    <>
      <form noValidate onSubmit={submit} className="grid gap-4">
        <PasswordField
          label="Current password"
          autoComplete="current-password"
          error={formState.errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <PasswordField
          label="New password"
          description="At least 8 characters."
          autoComplete="new-password"
          error={formState.errors.newPassword?.message}
          {...register('newPassword')}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          error={formState.errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className="mt-0.5 size-5 accent-primary" {...register('revokeOtherSessions')} />
          <span>
            <span className="block text-sm font-semibold">Sign out of my other devices</span>
            <span className="block text-sm text-muted-foreground">
              Phones and computers where you are signed in will need the new password.
            </span>
          </span>
        </label>
        {alert && <FormAlert>{alert}</FormAlert>}
        <ChangeButton isChanging={isChanging} />
      </form>
      {changed && <Changed revokedOthers={changed.revokedOthers} />}
    </>
  )
}

/** The Password card: the form, or the Google or Facebook notice for an account without a password (spec M2-07). */
const PasswordCard = ({ signInMethods }: { signInMethods: SignInMethods }) => (
  <Card>
    {signInMethods.includes('email') && <PasswordForm />}
    <SocialOnly methods={signInMethods} />
  </Card>
)

export default PasswordCard
