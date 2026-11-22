'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import FormAlert from '@/app/_components/shared/FormAlert'
import { FacebookIcon, GoogleIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { useSocialSignIn } from '@/hooks/use-social-sign-in'
import { socialFailureOf, type SocialProvider, withNext } from '@/lib/auth'
import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'

const PROVIDERS = [
  { id: 'google', name: 'Google', Icon: GoogleIcon },
  { id: 'facebook', name: 'Facebook', Icon: FacebookIcon },
] as const satisfies { id: SocialProvider; name: string; Icon: typeof GoogleIcon }[]

type SocialButtonsProps = {
  /** "Continue" on `/login`, "Sign up" on `/register` (mockups m2-01 and m2-02). */
  verb: 'Continue' | 'Sign up'
  next: string | null
  /** The `error` code Better Auth added to `/login` after a failed Google or Facebook sign-in. */
  returnError?: string | null
}

/**
 * Google and Facebook above the email form, with the "or with your email" divider (spec M2-02 AC-1, AC-2, AC-5,
 * AC-6). A returned error shows once: the address keeps only `next`, so a reload shows the plain page.
 */
const SocialButtons = ({ verb, next, returnError = null }: SocialButtonsProps) => {
  const social = useSocialSignIn(next)
  const [returned] = useState(() => socialFailureOf(returnError))
  // Once a button is pressed, its own outcome replaces the returned error.
  const failure = social.provider ? social.failure : returned
  const unavailable = PROVIDERS.find(({ id }) => id === social.provider)?.name

  useEffect(() => {
    if (returnError) window.history.replaceState(null, '', withNext(window.location.pathname, next))
  }, [returnError, next])

  return (
    <div className="mt-6">
      <FailureAlert failure={failure} tooMany={TOO_MANY.signIn} onTryAgain={social.tryAgain} />
      {failure === 'provider-unavailable' && (
        <FormAlert className="mb-5">
          {unavailable} sign-in is not available right now. Please sign in with your email.
        </FormAlert>
      )}
      <div className="grid gap-3">
        {PROVIDERS.map(({ id, name, Icon }) => (
          <Button
            key={id}
            type="button"
            variant="outline"
            className="w-full"
            aria-disabled={social.isBusy || undefined}
            aria-busy={(social.isBusy && social.provider === id) || undefined}
            onClick={() => void social.start(id)}
          >
            {social.isBusy && social.provider === id ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Icon />
            )}
            {verb} with {name}
          </Button>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        or with your email
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>
    </div>
  )
}

export default SocialButtons
