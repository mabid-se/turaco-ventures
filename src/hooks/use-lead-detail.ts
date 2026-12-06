'use client'

import { ADMIN_DASHBOARD_QUERY_KEY, NEWEST_LEADS_QUERY_KEY } from '@/hooks/use-admin-dashboard'
import { LEADS_LIST_QUERY_KEY } from '@/hooks/use-lead-inbox'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { leadPageLink, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export type LeadDetail = components['schemas']['LeadDetailResponseDto']
export type LeadUpdate = components['schemas']['UpdateLeadDto']

export const leadDetailQueryKey = (id: string) => ['admin', 'leads', 'detail', id] as const

/** A changed lead refreshes the lists (table and board), the newest leads and the dashboard counts. */
export function refreshLeadLists(client: QueryClient) {
  for (const queryKey of [LEADS_LIST_QUERY_KEY, NEWEST_LEADS_QUERY_KEY, ADMIN_DASHBOARD_QUERY_KEY]) {
    void client.invalidateQueries({ queryKey })
  }
}

/** Sends a signed-out person to sign in, back to this lead after (spec M2-05 Error behavior). */
function useSignInOn(error: unknown, id: string) {
  const router = useRouter()
  const signedOut = error instanceof ApiError && error.isUnauthorized
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, leadPageLink(id)))
  }, [signedOut, router, id])
}

/**
 * One lead with its items, account and notes, oldest first (spec M2-05 AC-10, AC-14, AC-16). A 404, or a 403 for a
 * lead that is not the sales person's, is "not found"; any other failure can be asked again.
 */
export function useLeadDetail(id: string) {
  const lead = useQuery({
    queryKey: leadDetailQueryKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/leads/{id}', { params: { path: { id } } })),
  })
  useSignInOn(lead.error, id)

  const retry = () => void lead.refetch()
  if (lead.error instanceof ApiError && (lead.error.status === 404 || lead.error.isForbidden)) {
    return { status: 'not-found' as const, retry }
  }
  if (lead.isError) return { status: 'error' as const, retry }
  if (!lead.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, lead: lead.data, retry }
}

/**
 * Saves the changed status and assignee in one request (spec M2-05 AC-11, AC-13). The answer replaces the shown
 * lead, with its new history notes; the inbox, the dashboard and its newest leads are asked again.
 */
export function useLeadUpdate(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: LeadUpdate) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/leads/{id}', { params: { path: { id } }, body })),
    onSuccess: (lead) => {
      client.setQueryData(leadDetailQueryKey(id), lead)
      refreshLeadLists(client)
    },
  })
  useSignInOn(update.error, id)
  return update
}

/** Adds a typed note (spec M2-05 AC-15); the lead is asked again so the note shows in its place. */
export function useAddLeadNote(id: string) {
  const client = useQueryClient()
  const add = useMutation({
    mutationFn: (text: string) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/leads/{id}/notes', { params: { path: { id } }, body: { text } }),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: leadDetailQueryKey(id) }),
  })
  useSignInOn(add.error, id)
  return add
}

/**
 * Archives the lead (spec M4-02 AC-9): the lists refresh and the lead leaves the cache, since its page answers 404
 * afterwards. A 404 asks the lead again, so the page shows "We could not find this lead".
 */
export function useArchiveLead(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/leads/{id}', { params: { path: { id } } })),
    onSuccess: () => refreshLeadLists(client),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404)
        void client.invalidateQueries({ queryKey: leadDetailQueryKey(id) })
    },
  })
  useSignInOn(archive.error, id)
  const forget = () => client.removeQueries({ queryKey: leadDetailQueryKey(id) })
  return { ...archive, forget }
}
