'use client'

import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'

import { MY_BOOKING_REQUESTS_KEY } from '@/hooks/use-account-overview'
import { useItemByAddress } from '@/hooks/use-item-by-address'
import { useSignInOn } from '@/hooks/use-vendors'
import { BOOKING_STATUSES, type BookingStatus } from '@/lib/account'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { BookingRequestBody } from '@/lib/booking-request'

const PAGE_SIZE = 20

/** Create and cancel refresh every list, count, detail and the overview's "Waiting for us" (spec M5-05 data). */
const useRefreshBookings = () => {
  const client = useQueryClient()
  return () => void client.invalidateQueries({ queryKey: MY_BOOKING_REQUESTS_KEY })
}

/** "Send request" (spec M5-05 AC-4): one `createMyBookingRequest` per press. */
export function useCreateBookingRequest() {
  const refresh = useRefreshBookings()
  const create = useMutation({
    mutationFn: (body: BookingRequestBody) =>
      apiRequest(() => sessionApiClient.POST('/api/v1/me/booking-requests', { body })),
    onSuccess: refresh,
  })
  useSignInOn([create.error])
  return create
}

const countQuery = (status: BookingStatus | null) => {
  const query = { page: 1, pageSize: 1, ...(status && { status }) }
  return {
    queryKey: [...MY_BOOKING_REQUESTS_KEY, 'count', status],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/booking-requests', { params: { query } })),
    select: (answer: { meta: { total: number } }) => answer.meta.total,
  }
}

/**
 * My bookings (spec M5-05 AC-6): one page of requests for the status chip in the URL, newest first, and the four chip
 * counts from each status's `meta.total`.
 */
export function useMyBookings(status: BookingStatus | null, page: number) {
  const query = { page, pageSize: PAGE_SIZE, ...(status && { status }) }
  const list = useQuery({
    queryKey: [...MY_BOOKING_REQUESTS_KEY, 'list', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/booking-requests', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  const counts = useQueries({ queries: [null, ...BOOKING_STATUSES].map(countQuery) })
  useSignInOn([list.error, ...counts.map((count) => count.error)])
  const [all, pending, confirmed, cancelled] = counts.map((count) => count.data)
  const isError = list.isError || counts.some((count) => count.isError)
  const retry = () => {
    void list.refetch()
    counts.forEach((count) => void count.refetch())
  }
  return { list, counts: { all, pending, confirmed, cancelled }, isError, retry }
}

/** One request for its page (spec M5-05 AC-7); a 404 or a bad id is "not found" (AC-10). */
export function useMyBooking(address: string) {
  const request = useItemByAddress({
    address,
    keyOf: (id) => [...MY_BOOKING_REQUESTS_KEY, 'detail', id],
    fetchItem: (id) =>
      apiRequest(() => sessionApiClient.GET('/api/v1/me/booking-requests/{id}', { params: { path: { id } } })),
    idOf: (item) => item.id,
    readableOf: (item) => item.number,
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
  })
  useSignInOn([request.error])
  const notFound = request.error instanceof ApiError && (request.error.status === 404 || request.error.status === 400)
  return { request, notFound }
}

/** "Cancel request" (spec M5-05 AC-8, AC-9): one `cancelMyBookingRequest`; any answer reloads the request. */
export function useCancelBookingRequest(id: string) {
  const refresh = useRefreshBookings()
  const cancel = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/me/booking-requests/{id}/cancel', { params: { path: { id } } })),
    onSettled: refresh,
  })
  useSignInOn([cancel.error])
  return cancel
}
