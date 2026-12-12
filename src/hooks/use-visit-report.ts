'use client'

import { sessionApiClient } from '@/lib/api'
import { reportsVisits, visitCookie, visitReport, visitStart } from '@/lib/visits'
import { useEffect, useRef } from 'react'

/** Runs `send` once the page has loaded, so the report never competes with the page itself (AC-9). */
function afterLoad(send: () => void) {
  if (document.readyState === 'complete') {
    setTimeout(send, 0)
    return
  }
  window.addEventListener('load', send, { once: true })
}

/**
 * The visit log's browser side (spec M7-08 AC-6 to AC-9): on each page, the visit cookie's time moves on; a new
 * visit (no cookie, or 30 minutes idle) is reported once, through the site's own `/api/v1` rewrite so the API sees
 * the session cookie. A failed report is dropped: no message, no error report, no retry. The referring site belongs
 * to the page the browser loaded, so a visit that starts later in the same tab has none.
 */
export function useVisitReport(pathname: string) {
  const isFirstPage = useRef(true)

  useEffect(() => {
    if (!reportsVisits(pathname)) return
    const now = Date.now()
    const visit = visitStart(document.cookie, now, () => crypto.randomUUID())
    document.cookie = visitCookie(visit.id, now, window.location.protocol === 'https:')
    const referrer = isFirstPage.current ? document.referrer : ''
    isFirstPage.current = false
    if (!visit.isNew) return
    const body = visitReport(visit.id, window.location.href, referrer)
    afterLoad(() => {
      sessionApiClient.POST('/api/v1/public/visits', { body }).catch(() => undefined)
    })
  }, [pathname])
}
