'use client'

import { type ContentQuery, useContentList } from '@/hooks/use-content-list'
import { useItemByAddress } from '@/hooks/use-item-by-address'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import { BOOKING_REQUEST_CHIPS } from '@/lib/booking-request'
import type { ContentListState } from '@/lib/content-list'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type AdminBookingRequest = components['schemas']['AdminBookingRequestDto']
export type BookingRequestChange = components['schemas']['UpdateBookingRequestDto']

const BOOKINGS_KEY = ['admin', 'booking-requests'] as const
const detailKey = (id: string) => [...BOOKINGS_KEY, 'detail', id]
type ListQuery = operations['listBookingRequests']['parameters']['query']

const fetchBookingsPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/booking-requests', { params: { query: query as ListQuery } }))

/**
 * `/admin/bookings` (spec M5-06 AC-2, AC-3): search, chips and page in the URL, newest first; "3 waiting" is the
 * pending list's `meta.total`.
 */
export function useBookingRequestList(initial: ContentListState<typeof BOOKING_REQUEST_CHIPS>) {
  const content = useContentList({
    queryKey: BOOKINGS_KEY,
    chips: BOOKING_REQUEST_CHIPS,
    initial,
    fetchPage: fetchBookingsPage,
    withTabs: false,
  })
  const waiting = useQuery({
    queryKey: [...BOOKINGS_KEY, 'waiting'],
    queryFn: () => fetchBookingsPage({ page: 1, pageSize: 1, status: ['pending'] }),
    select: (answer) => answer.meta.total,
  })
  return { ...content, waiting: waiting.data }
}

/** One request for the side sheet (spec M5-06 AC-4); a 404 is "not found". */
export function useAdminBookingRequest(address: string) {
  const request = useItemByAddress({
    address,
    keyOf: detailKey,
    fetchItem: (id) =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/booking-requests/{id}', { params: { path: { id } } })),
    idOf: (item) => item.id,
    readableOf: (item) => item.number,
  })
  useSignInOn([request.error])
  return request
}

/**
 * Confirm, cancel with a reason, or link a quotation (spec M5-06 AC-5 to AC-8): one `updateBookingRequest` per press.
 * The answer replaces the open request; any answer asks the list and the request again.
 */
export function useUpdateBookingRequest(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    meta: { waitFor: BOOKINGS_KEY },
    mutationFn: (body: BookingRequestChange) =>
      apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/booking-requests/{id}', { params: { path: { id } }, body }),
      ),
    onSuccess: (request) => client.setQueryData(detailKey(id), request),
    onError: () => client.invalidateQueries({ queryKey: BOOKINGS_KEY }),
  })
  useSignInOn([update.error])
  return update
}

/** The customer's quotations for the picker (spec M5-06 AC-7, Q1 B), searched by number or name. */
export function useCustomerQuotations(customerId: string, q: string, enabled: boolean) {
  const query = { customerId, pageSize: 20, ...(q && { q }) }
  const quotations = useQuery({
    queryKey: ['admin', 'quotations', 'customer', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/quotations', { params: { query } })),
    select: (answer) => answer.data,
    placeholderData: keepPreviousData,
    enabled,
  })
  useSignInOn([quotations.error])
  return quotations
}
