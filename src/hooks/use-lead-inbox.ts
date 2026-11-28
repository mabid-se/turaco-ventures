'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LEADS_PAGE_LINK, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { type LeadInboxState, leadInboxSearch, leadListQuery, parseLeadInbox } from '@/lib/lead-inbox'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export const LEADS_LIST_QUERY_KEY = ['admin', 'leads', 'list'] as const

/**
 * The leads inbox (spec M2-05 AC-2 to AC-7): the search, filters, sort and page live in the URL, one `listLeads`
 * request per state. A change adds a history entry (Back shows the earlier list); typing in the search replaces it.
 * The current rows stay while the next request runs (AC-6). The API scopes the rows to the person (M2-10).
 */
export function useLeadInbox(initial: LeadInboxState) {
  const router = useRouter()
  const [state, setState] = useState(initial)

  useEffect(() => {
    const restore = () => setState(parseLeadInbox(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const update = (next: LeadInboxState, how: 'push' | 'replace' = 'push') => {
    setState(next)
    const url = `${window.location.pathname}${leadInboxSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  const query = leadListQuery(state)
  const leads = useQuery({
    queryKey: [...LEADS_LIST_QUERY_KEY, query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/leads', { params: { query } })),
    placeholderData: keepPreviousData,
  })

  const signedOut = leads.error instanceof ApiError && leads.error.isUnauthorized
  const here = `${LEADS_PAGE_LINK}${leadInboxSearch(state)}`
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, here))
  }, [signedOut, router, here])

  const retry = () => void leads.refetch()

  return { state, update, retry, list: listOf(leads) }
}

type LeadsData = components['schemas']['LeadListResponseDto']

function listOf(leads: { data?: LeadsData; isError: boolean; isPlaceholderData: boolean }) {
  if (leads.isError) return { status: 'error' as const }
  if (!leads.data) return { status: 'loading' as const }
  const { data, meta } = leads.data
  return {
    status: 'ready' as const,
    leads: data,
    total: meta.total,
    page: meta.page,
    pageSize: meta.pageSize,
    pageCount: Math.max(1, Math.ceil(meta.total / meta.pageSize)),
    isPaging: leads.isPlaceholderData,
  }
}
