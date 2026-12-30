'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

/** The link on this site that a plain click would open in this tab, or null. */
function linkOf(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link?.href || link.target === '_blank' || link.hasAttribute('download')) return null
  const { origin, pathname, search, hash } = new URL(link.href)
  return origin === window.location.origin ? `${pathname}${search}${hash}` : null
}

const pushSamePage = () => window.history.pushState(null, '', window.location.href)

/**
 * Asks before a changed form is left (spec M9-01 AC-6): by its own Cancel (`ask`), a link, the browser's Back button,
 * or closing the tab (the browser's own question). `leave` runs for Cancel and Back; a link opens its page.
 */
export function useLeaveGuard(isChanged: boolean, leave: () => void) {
  const router = useRouter()
  const [asked, setAsked] = useState<{ link: string | null } | null>(null)
  const askFor = useEffectEvent((link: string | null) => setAsked({ link }))

  const hasSpareEntry = useRef(false)

  const goneBack = useEffectEvent(() => {
    if (!hasSpareEntry.current) return
    hasSpareEntry.current = isChanged
    if (!isChanged) return window.history.back()
    pushSamePage()
    askFor(null)
  })
  // A changed form adds a second history entry for its own page, so Back lands on the same page and can be asked
  // about. The router's own listener always runs first, so a Back to another page could not be stopped here.
  useEffect(() => {
    window.addEventListener('popstate', goneBack)
    return () => window.removeEventListener('popstate', goneBack)
  }, [])

  useEffect(() => {
    if (!isChanged) return
    if (!hasSpareEntry.current) pushSamePage()
    hasSpareEntry.current = true

    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    const click = (event: MouseEvent) => {
      const link = linkOf(event)
      if (link === null) return
      event.preventDefault()
      event.stopPropagation()
      askFor(link)
    }

    window.addEventListener('beforeunload', beforeUnload)
    document.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
      document.removeEventListener('click', click, true)
    }
  }, [isChanged])

  return {
    isAsking: asked !== null,
    /** Leaves at once when nothing changed. */
    ask: () => (isChanged ? setAsked({ link: null }) : leave()),
    stay: () => setAsked(null),
    confirm: () => {
      setAsked(null)
      if (asked?.link) router.push(asked.link)
      else leave()
    },
  }
}
