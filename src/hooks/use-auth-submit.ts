'use client'

import { type AuthFailure, failureOf } from '@/lib/auth'
import { useRef, useState } from 'react'

type AuthSubmitOptions<Values> = {
  /** The request; Better Auth calls answer `{ error }` instead of throwing. A throw (no answer) is also a failure. */
  request: (values: Values) => Promise<{ error?: unknown }>
  onSuccess: (values: Values) => unknown
  /** Runs after a failure is shown, for example to clear the password or place field errors. */
  onFailure?: (failure: AuthFailure, error: unknown) => void
}

/**
 * One auth request at a time (spec M2-01 AC-10): the busy flag, the failure kind for the alert, and "Try again",
 * which repeats the last request with the same values (Error behavior).
 */
export function useAuthSubmit<Values>({ request, onSuccess, onFailure }: AuthSubmitOptions<Values>) {
  const [failure, setFailure] = useState<AuthFailure | null>(null)
  const [isBusy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const lastValues = useRef<Values | null>(null)

  const run = async (values: Values) => {
    if (inFlight.current) return
    inFlight.current = true
    lastValues.current = values
    setBusy(true)
    setFailure(null)
    let error: unknown = null
    try {
      error = (await request(values)).error ?? null
    } catch (thrown) {
      error = thrown
    }
    if (!error) {
      // Stay busy after a success: the page moves on (sign-in) or shows its result, so nothing is sent twice.
      try {
        return await onSuccess(values)
      } catch (thrown) {
        error = thrown
      }
    }
    const kind = failureOf(error)
    setFailure(kind)
    onFailure?.(kind, error)
    inFlight.current = false
    setBusy(false)
  }

  return {
    failure,
    isBusy,
    run,
    tryAgain: () => {
      if (lastValues.current) void run(lastValues.current)
    },
  }
}
