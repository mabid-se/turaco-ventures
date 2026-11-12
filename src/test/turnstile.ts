import { act } from '@testing-library/react'
import { vi } from 'vitest'

type RenderOptions = {
  sitekey: string
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

/**
 * A stand-in for Cloudflare's `window.turnstile` (a browser API, like the matchMedia stub; spec M1-02 Decision 2).
 * The test plays the visitor's side: `solve()` hands a token, `expire()` and `fail()` fire the other callbacks.
 */
export function stubTurnstile() {
  let options: RenderOptions | null = null
  const api = {
    render: vi.fn((_container: HTMLElement, renderOptions: RenderOptions) => {
      options = renderOptions
      return 'widget-1'
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  }
  vi.stubGlobal('turnstile', api)

  const current = () => {
    if (!options) throw new Error('The Turnstile widget was not rendered')
    return options
  }

  return {
    api,
    siteKey: () => current().sitekey,
    solve: (token = 'token-from-cloudflare') => act(() => current().callback(token)),
    expire: () => act(() => current()['expired-callback']()),
    fail: () => act(() => current()['error-callback']()),
  }
}
