'use client'

import { LOGIN_PAGE_LINK, type SocialProvider, withNext } from '@/lib/auth'
import { authClient } from '@/lib/auth-client'
import { useRef, useState } from 'react'

import { useAuthSubmit } from './use-auth-submit'

/**
 * Google and Facebook sign-in (spec M2-02 AC-2, AC-3, AC-6). Both outcomes come back to `/login` with a safe `next`:
 * signed in, the M2-01c redirect sends the person on; failed, Better Auth adds `?error=<code>`. On success the Better
 * Auth client opens the provider page itself, so the buttons stay busy while the browser leaves.
 */
export function useSocialSignIn(next: string | null) {
  const [provider, setProvider] = useState<SocialProvider | null>(null)
  // The provider of the request in flight; a second press, even in the same render, keeps the first one.
  const pending = useRef<SocialProvider | null>(null)
  const returnPage = withNext(LOGIN_PAGE_LINK, next)
  const submit = useAuthSubmit<SocialProvider>({
    request: (chosen) =>
      authClient.signIn.social({ provider: chosen, callbackURL: returnPage, errorCallbackURL: returnPage }),
    onSuccess: () => undefined,
    onFailure: () => {
      pending.current = null
    },
  })

  const start = async (chosen: SocialProvider) => {
    if (pending.current) return
    pending.current = chosen
    setProvider(chosen)
    await submit.run(chosen)
  }

  return {
    failure: submit.failure,
    isBusy: submit.isBusy,
    provider,
    start,
    // "Try again" repeats the last provider (spec M2-01 Error behavior).
    tryAgain: () => {
      if (provider) void start(provider)
    },
  }
}
