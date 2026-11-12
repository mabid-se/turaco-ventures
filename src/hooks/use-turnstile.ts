'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** widget: render Cloudflare's widget; skipped: no key outside production; unavailable: no key in production. */
export type TurnstileMode = 'widget' | 'skipped' | 'unavailable'

/** What the widget shows besides itself: nothing yet, or what went wrong with the check. */
export type TurnstileStatus = 'idle' | 'solved' | 'expired' | 'failed' | 'load-error'

type TurnstileRenderOptions = {
  sitekey: string
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

// Cloudflare's explicit-render API (API guide public-form-setup.md 5.5).
declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileRenderOptions) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

/** Spec M1-02 Decision 3: a missing site key skips the check locally and closes the form in a production build. */
export function getTurnstileMode(siteKey: string | undefined, isProduction: boolean): TurnstileMode {
  if (siteKey) return 'widget'
  return isProduction ? 'unavailable' : 'skipped'
}

type UseTurnstileOptions = {
  siteKey?: string
  mode: TurnstileMode
  /** Gets each new token, and null when the token expires or the check fails. */
  onToken: (token: string | null) => void
}

/**
 * Renders the Turnstile widget into the container once Cloudflare's script is ready (spec M1-02 AC-9). A token works
 * once and lasts about 300 seconds, so the form calls reset() after every response (guide 5.5 and 5.7).
 */
export function useTurnstile({ siteKey, mode, onToken }: UseTurnstileOptions) {
  // After a client-side navigation the script is already there; the first visit waits for next/script's onReady.
  const [isScriptReady, setScriptReady] = useState(() => typeof window !== 'undefined' && Boolean(window.turnstile))
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [status, setStatus] = useState<TurnstileStatus>('idle')
  const widgetId = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    const api = window.turnstile
    if (mode !== 'widget' || !siteKey || !isScriptReady || !container || !api) return
    const id = api.render(container, {
      sitekey: siteKey,
      callback: (token) => {
        setStatus('solved')
        onTokenRef.current(token)
      },
      'expired-callback': () => {
        setStatus('expired')
        onTokenRef.current(null)
      },
      'error-callback': () => {
        setStatus('failed')
        onTokenRef.current(null)
      },
    })
    widgetId.current = id
    return () => {
      api.remove(id)
      widgetId.current = null
    }
  }, [mode, siteKey, isScriptReady, container])

  const reset = useCallback(() => {
    if (!widgetId.current) return
    setStatus('idle')
    window.turnstile?.reset(widgetId.current)
  }, [])

  const onScriptReady = useCallback(() => setScriptReady(true), [])
  const onScriptError = useCallback(() => setStatus('load-error'), [])

  return { mode, status, attachContainer: setContainer, reset, onScriptReady, onScriptError }
}

export type Turnstile = ReturnType<typeof useTurnstile>
