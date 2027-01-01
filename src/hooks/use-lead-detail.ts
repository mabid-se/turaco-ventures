'use client'

import { useItemByAddress } from '@/hooks/use-item-by-address'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { leadAddress } from '@/lib/readable-address'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export type LeadDetail = components['schemas']['LeadDetailResponseDto']
export type LeadUpdate = components['schemas']['UpdateLeadDto']

export const leadDetailQueryKey = (id: string) => ['admin', 'leads', 'detail', id] as const

/** A lead by its long id or its number, for its own page and for a quotation's (spec M9-02 AC-4). */
export const useLeadByAddress = (address: string) =>
  useItemByAddress({
    address,
    keyOf: leadDetailQueryKey,
    fetchItem: (id) => apiRequest(() => sessionApiClient.GET('/api/v1/admin/leads/{id}', { params: { path: { id } } })),
    idOf: (lead) => lead.id,
    readableOf: leadAddress,
  })

/**
 * One lead with its items, account and notes, oldest first (spec M2-05 AC-10, AC-14, AC-16). A 404, or a 403 for a
 * lead that is not the sales person's, is "not found"; any other failure can be asked again.
 */
export function useLeadDetail(address: string) {
  const lead = useLeadByAddress(address)
  useSignInOn([lead.error])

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
    onSuccess: (lead) => client.setQueryData(leadDetailQueryKey(id), lead),
  })
  useSignInOn([update.error])
  return update
}

/** Adds a typed note (spec M2-05 AC-15); the lead is asked again so the note shows in its place. */
export function useAddLeadNote(id: string) {
  const add = useMutation({
    meta: { waitFor: leadDetailQueryKey(id) },
    mutationFn: (text: string) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/leads/{id}/notes', { params: { path: { id } }, body: { text } }),
      ),
  })
  useSignInOn([add.error])
  return add
}

/**
 * Archives the lead (spec M4-02 AC-9): the lists refresh and the lead leaves the cache, since its page answers 404
 * afterwards. A 404 asks the lead again, so the page shows "We could not find this lead".
 */
export function useArchiveLead(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    meta: { archived: id },
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/leads/{id}', { params: { path: { id } } })),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404)
        void client.invalidateQueries({ queryKey: leadDetailQueryKey(id) })
    },
  })
  useSignInOn([archive.error])
  const forget = () => client.removeQueries({ queryKey: leadDetailQueryKey(id) })
  return { ...archive, forget }
}
