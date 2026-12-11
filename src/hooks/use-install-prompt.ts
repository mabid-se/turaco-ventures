'use client'

import { useEffect, useSyncExternalStore } from 'react'

/** Chrome's `beforeinstallprompt` event: the browser offers to install the app; `prompt()` opens its dialog. */
type InstallOffer = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

/** What the install banner shows (spec M6-07): the Install button, the iPhone Share steps (Q5 B), or nothing. */
export type InstallStatus = 'install' | 'iphone' | 'hidden'

/** "Not now" is remembered in this browser until its data is cleared (Q4 A). */
const NOT_NOW_KEY = 'turaco:install-banner'

let offer: InstallOffer | null = null
let done = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function saidNotNow() {
  try {
    return localStorage.getItem(NOT_NOW_KEY) === 'not-now'
  } catch {
    return false
  }
}

const openedFromHomeScreen = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

function currentStatus(): InstallStatus {
  if (done || saidNotNow() || openedFromHomeScreen()) return 'hidden'
  if (offer) return 'install'
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return 'iphone'
  return 'hidden'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Every staff page (the admin shell): catches the browser's install offer, which comes once per page load, so it is
 * still there when the person later opens Add expense; and registers the service worker in a production build (AC-3).
 */
export function useInstallSupport() {
  useEffect(() => {
    const catchOffer = (event: Event) => {
      event.preventDefault()
      offer = event as InstallOffer
      notify()
    }
    const installed = () => {
      done = true
      notify()
    }
    window.addEventListener('beforeinstallprompt', catchOffer)
    window.addEventListener('appinstalled', installed)
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/admin/', updateViaCache: 'none' }).catch(() => {})
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', catchOffer)
      window.removeEventListener('appinstalled', installed)
      offer = null
      done = false
    }
  }, [])
}

/** The install banner's state and actions (spec M6-07 AC-4 to AC-8). Hidden on the server and before hydration. */
export function useInstallPrompt() {
  const status = useSyncExternalStore(subscribe, currentStatus, () => 'hidden' as const)

  /** Opens the browser's dialog once; the banner goes, whatever the answer (AC-5). */
  const install = async () => {
    const used = offer
    if (!used) return
    offer = null
    done = true
    notify()
    await used.prompt()
    await used.userChoice
  }

  const dismiss = () => {
    try {
      localStorage.setItem(NOT_NOW_KEY, 'not-now')
    } catch {
      // Storage off (private mode): the banner still goes for this visit.
      done = true
    }
    notify()
  }

  return { status, install, dismiss }
}
