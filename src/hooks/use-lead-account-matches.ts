'use client'

import { leadDetailQueryKey, refreshLeadLists } from '@/hooks/use-lead-detail'
import { leadQuotationsKey } from '@/hooks/use-quotations'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type AccountMatch = components['schemas']['LeadAccountMatchDto']

const matchesKey = (leadId: string) => ['admin', 'leads', 'account-matches', leadId] as const

/** Customer accounts with the lead's phone or email, best match first (spec M5-06b AC-2, AC-3). */
export function useLeadAccountMatches(leadId: string) {
  const matches = useQuery({
    queryKey: matchesKey(leadId),
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/leads/{id}/account-matches', { params: { path: { id: leadId } } }),
      ),
    select: (answer) => answer.data,
  })
  useSignInOn([matches.error])
  return matches
}

/**
 * "Link account" (spec M5-06b AC-5, AC-6): one `linkLeadToUser`. The answer replaces the shown lead (its account and
 * the new history note), the lead's quotations and the lists are asked again and the matches are dropped.
 */
export function useLinkLead(leadId: string) {
  const client = useQueryClient()
  const link = useMutation({
    mutationFn: (userId: string) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/leads/{id}/link-user', {
          params: { path: { id: leadId } },
          body: { userId },
        }),
      ),
    onSuccess: (lead) => {
      client.setQueryData(leadDetailQueryKey(leadId), lead)
      void client.invalidateQueries({ queryKey: leadQuotationsKey(leadId) })
      client.removeQueries({ queryKey: matchesKey(leadId) })
      refreshLeadLists(client)
    },
  })
  useSignInOn([link.error])
  return {
    link,
    reloadLead: () => void client.invalidateQueries({ queryKey: leadDetailQueryKey(leadId) }),
    reloadMatches: () => void client.invalidateQueries({ queryKey: matchesKey(leadId) }),
  }
}
