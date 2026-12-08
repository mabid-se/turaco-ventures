'use client'

import { leadDetailQueryKey, refreshLeadLists } from '@/hooks/use-lead-detail'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { QuotationBody, QuotationChanges, QuotationDetail } from '@/lib/quotation-builder'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/** Every quotation query starts with this key. */
export const QUOTATIONS_QUERY_KEY = ['admin', 'quotations'] as const
export const leadQuotationsKey = (leadId: string) => [...QUOTATIONS_QUERY_KEY, 'lead', leadId]
export const quotationKey = (id: string) => [...QUOTATIONS_QUERY_KEY, 'detail', id]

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
