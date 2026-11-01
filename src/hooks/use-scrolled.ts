'use client'

import { useCallback, useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

/** True once the page is scrolled more than `threshold` px. The server render assumes the top of the page. */
export function useScrolled(threshold = 8): boolean {
  const isPastThreshold = useCallback(() => window.scrollY > threshold, [threshold])
  return useSyncExternalStore(subscribe, isPastThreshold, () => false)
}
