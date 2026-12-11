import { act } from '@testing-library/react'
import { vi } from 'vitest'

import { useInstallSupport } from '@/hooks/use-install-prompt'

/** Safari on an iPhone: no install event, only Share, then Add to Home Screen (spec M6-07 AC-8). */
export const IPHONE_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'

/** What the admin shell does on every staff page: catch the browser's install offer. */
export const CatchInstallOffer = () => {
  useInstallSupport()
  return null
}

/** The browser's `beforeinstallprompt`: Chrome offers to install; `outcome` is the person's answer in its dialog. */
export function offerInstall(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const prompt = vi.fn(async () => {})
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome, platform: 'web' }),
  })
  act(() => {
    window.dispatchEvent(event)
  })
  return { event, prompt }
}

/** The app was opened from the home screen icon (display mode standalone). */
export function openedFromHomeScreen() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(display-mode: standalone)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
}

export function onIphone() {
  vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(IPHONE_AGENT)
}
