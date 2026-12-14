'use client'

import { useConsent } from '@/hooks/use-consent'
import { sessionApiClient } from '@/lib/api'
import { afterPageLoad } from '@/lib/utils'
import { mayReportVisits, reportsVisits, visitCookie, visitReport, visitStart } from '@/lib/visits'
import { useEffect, useRef } from 'react'

/**
 * The visit log's browser side (spec M7-08 AC-6 to AC-9): on each page, the visit cookie's time moves on; a new
 * visit (no cookie, or 30 minutes idle) is reported once, through the site's own `/api/v1` rewrite so the API sees
 * the session cookie. A failed report is dropped: no message, no error report, no retry. The referring site belongs
 * to the page the browser loaded, so a visit that starts later in the same tab has none.
 * The privacy choice comes first (spec M7-10 AC-2 to AC-4): before a choice in the region, or after No thanks, nothing
 * is written or sent. It reads the cookie itself, so the first page never acts on the server's "no banner" view; the
 * choice only makes it run again, so Allow reports the current page.
 */
export function useVisitReport(pathname: string) {
  const isFirstPage = useRef(true)
  const { state: consent } = useConsent()

  useEffect(() => {
    if (!reportsVisits(pathname) || !mayReportVisits(document.cookie)) return
    const now = Date.now()
    const visit = visitStart(document.cookie, now, () => crypto.randomUUID())
    document.cookie = visitCookie(visit.id, now, window.location.protocol === 'https:')
    const referrer = isFirstPage.current ? document.referrer : ''
    isFirstPage.current = false
    if (!visit.isNew) return
    const body = visitReport(visit.id, window.location.href, referrer)
    afterPageLoad(() => {
      sessionApiClient.POST('/api/v1/public/visits', { body }).catch(() => undefined)
    })
  }, [pathname, consent])
}
