'use client'

import { type ContentQuery, useContentList } from '@/hooks/use-content-list'
import { leadDetailQueryKey, refreshLeadLists } from '@/hooks/use-lead-detail'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import {
  QUOTATION_CHIPS,
  type QuotationBody,
  type QuotationChanges,
  type QuotationDetail,
} from '@/lib/quotation-builder'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/** Every quotation query starts with this key. */
export const QUOTATIONS_QUERY_KEY = ['admin', 'quotations'] as const
export const leadQuotationsKey = (leadId: string) => [...QUOTATIONS_QUERY_KEY, 'lead', leadId]
export const quotationKey = (id: string) => [...QUOTATIONS_QUERY_KEY, 'detail', id]

type ListQuery = operations['listQuotations']['parameters']['query']

const fetchQuotationsPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/quotations', { params: { query: query as ListQuery } }))

/** `/admin/quotations` (spec M4-11 AC-1, AC-2): search, chips and page in the URL; no tabs, so no tab counts. */
export const useQuotationList = (initial: ContentListState<typeof QUOTATION_CHIPS>) =>
  useContentList({
    queryKey: QUOTATIONS_QUERY_KEY,
    chips: QUOTATION_CHIPS,
    initial,
    fetchPage: fetchQuotationsPage,
    withTabs: false,
  })

/** A lead's quotations, newest first (spec M4-03 AC-1); a lead has few, so one page of 50 holds them. */
export function useLeadQuotations(leadId: string) {
  const list = useQuery({
    queryKey: leadQuotationsKey(leadId),
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/quotations', { params: { query: { leadId, pageSize: 50 } } }),
      ),
    select: (page) => page.data,
  })
  useSignInOn([list.error])
  return list
}

/** One quotation (spec M4-03 AC-10): a 404 or 403 is "not found"; any other failure can be asked again. */
export function useQuotation(id: string) {
  const quotation = useQuery({
    queryKey: quotationKey(id),
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/quotations/{id}', { params: { path: { id } } })),
  })
  useSignInOn([quotation.error])
  const retry = () => void quotation.refetch()
  const error = quotation.error
  if (error instanceof ApiError && (error.status === 404 || error.isForbidden)) {
    return { status: 'not-found' as const, retry }
  }
  if (quotation.isError) return { status: 'error' as const, retry }
  if (!quotation.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, quotation: quotation.data, retry }
}

/** A saved quotation becomes its page's data; the lead's quotations, the lead and the lead lists are asked again. */
function refreshAfterSave(client: QueryClient, quotation: QuotationDetail) {
  client.setQueryData(quotationKey(quotation.id), quotation)
  void client.invalidateQueries({ queryKey: leadQuotationsKey(quotation.lead.id) })
  void client.invalidateQueries({ queryKey: leadDetailQueryKey(quotation.lead.id) })
  refreshLeadLists(client)
}

/** "Create quotation" (spec M4-03 AC-9). */
export function useCreateQuotation() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: QuotationBody) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/quotations', { body })),
    onSuccess: (quotation) => refreshAfterSave(client, quotation),
  })
  useSignInOn([create.error])
  return create
}

/** "Save draft" (spec M4-03 AC-10). */
export function useUpdateQuotation(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: QuotationChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/quotations/{id}', { params: { path: { id } }, body })),
    onSuccess: (quotation) => refreshAfterSave(client, quotation),
  })
  useSignInOn([update.error])
  return update
}

type StatusChange = 'sent' | 'accepted' | 'rejected'

/** After a status change or a copy: every quotation list, the lead (its history gains a note) and the lead lists. */
function refreshAfterChange(client: QueryClient, quotation: QuotationDetail) {
  void client.invalidateQueries({
    queryKey: QUOTATIONS_QUERY_KEY,
    predicate: (query) => query.queryKey[2] !== 'detail',
  })
  void client.invalidateQueries({ queryKey: leadDetailQueryKey(quotation.lead.id) })
  refreshLeadLists(client)
}

/**
 * "Mark as sent", "Mark accepted" and "Mark rejected" (spec M4-11 AC-6, AC-7): the answer becomes the page's data, so a
 * sent draft turns into the read view. A 409 (AC-9) loads the quotation again.
 */
export function useChangeQuotationStatus(id: string) {
  const client = useQueryClient()
  const change = useMutation({
    mutationFn: (status: StatusChange) =>
      apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/quotations/{id}/status', {
          params: { path: { id } },
          body: { status },
        }),
      ),
    onSuccess: (quotation) => {
      client.setQueryData(quotationKey(id), quotation)
      refreshAfterChange(client, quotation)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409)
        void client.invalidateQueries({ queryKey: quotationKey(id) })
    },
  })
  useSignInOn([change.error])
  return change
}

/** "Duplicate" (spec M4-11 AC-8): a new draft with the same lead, lines and prices. */
export function useDuplicateQuotation(id: string) {
  const client = useQueryClient()
  const duplicate = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/quotations/{id}/duplicate', { params: { path: { id } } })),
    onSuccess: (copy) => {
      client.setQueryData(quotationKey(copy.id), copy)
      refreshAfterChange(client, copy)
    },
  })
  useSignInOn([duplicate.error])
  return duplicate
}

/**
 * The quotation's lead (spec M4-03 AC-2, AC-3): its request fills a new quotation and its summary stays beside the
 * builder. A missing id, a 404 or a 403 is "not found" (Error behavior); sign-in comes back to this page.
 */
export function useQuotationLead(leadId: string) {
  const lead = useQuery({
    queryKey: leadDetailQueryKey(leadId),
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/leads/{id}', { params: { path: { id: leadId } } })),
    enabled: Boolean(leadId),
  })
  useSignInOn([lead.error])
  const retry = () => void lead.refetch()
  const error = lead.error
  if (!leadId || (error instanceof ApiError && (error.status === 404 || error.isForbidden))) {
    return { status: 'not-found' as const, retry }
  }
  if (lead.isError) return { status: 'error' as const, retry }
  if (!lead.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, lead: lead.data, retry }
}
