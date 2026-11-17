'use client'

import { type AuthFailure, failureOf, VERIFY_EMAIL_PAGE_LINK, withNext } from '@/lib/auth'
import { authClient } from '@/lib/auth-client'
import { useEffect, useRef, useState } from 'react'

export type ResendStatus = 'idle' | 'sending' | 'sent'

/** After a send, the button waits this long before it shows again, to stay under the API's rate limit. */
export const RESEND_WAIT_MS = 30_000

/**
 * "Send the link again" for the verification email (spec M2-01 AC-3, AC-4, AC-5). The link comes back to
 * `/verify-email`, keeping a safe `next`; one send at a time, then a 30-second wait.
 */
export function useResendVerification(next: string | null) {
  const [status, setStatus] = useState<ResendStatus>('idle')
  const [failure, setFailure] = useState<AuthFailure | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  /** Sends the link; true when it went out. */
  const send = async (email: string): Promise<boolean> => {
    if (status !== 'idle') return false
    setStatus('sending')
    setFailure(null)
    try {
      const { error } = await authClient.sendVerificationEmail({
        email,
        callbackURL: withNext(VERIFY_EMAIL_PAGE_LINK, next),
      })
      if (error) {
        setFailure(failureOf(error))
        setStatus('idle')
        return false
      }
      setStatus('sent')
      timer.current = setTimeout(() => setStatus('idle'), RESEND_WAIT_MS)
      return true
    } catch (error) {
      setFailure(failureOf(error))
      setStatus('idle')
      return false
    }
  }

  return { status, failure, send }
}
