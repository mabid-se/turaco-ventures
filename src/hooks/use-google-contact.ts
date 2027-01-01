'use client'

import type { LeadDetail } from '@/hooks/use-lead-detail'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type GoogleContactCard = components['schemas']['GoogleContactCardDto']

const PATH = '/api/v1/admin/leads/{id}/google-contact'
const NOT_ADDED: GoogleContactCard = { status: 'not_added', contact: null, differences: [], openUrl: null }

/**
 * The lead's card in Google Contacts (spec M9-03). Google is asked when the page opens and when the lead's name, phone
 * or email changes: the key holds them, and stays outside 'admin', whose data is asked again after every save. Adding
 * and updating answer with the new card; the shared refresh then brings the lead's new history line (AC-7).
 */
export function useGoogleContact({ id, name, phone, email }: LeadDetail) {
  const client = useQueryClient()
  const key = ['google-contact', id, name, phone, email]
  const params = { path: { id } }
  const show = (card: GoogleContactCard) => client.setQueryData(key, card)

  const card = useQuery({
    queryKey: key,
    queryFn: () => apiRequest(() => sessionApiClient.GET(PATH, { params })),
    staleTime: Infinity,
    gcTime: 0,
  })
  const add = useMutation({
    mutationFn: () => apiRequest(() => sessionApiClient.POST(PATH, { params })),
    onSuccess: show,
  })
  const update = useMutation({
    mutationFn: () => apiRequest(() => sessionApiClient.PATCH(PATH, { params })),
    onSuccess: show,
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) show(NOT_ADDED)
    },
  })
  useSignInOn([card.error, add.error, update.error])
  return { card, add, update }
}
