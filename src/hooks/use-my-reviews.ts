'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type MyReview = components['schemas']['MyReviewDto']
export type NewReview = components['schemas']['CreateReviewDto']
export type ReviewChange = components['schemas']['UpdateReviewDto']

export const MY_REVIEWS_KEY = ['me', 'reviews'] as const
export const MY_REVIEWS_PAGE_SIZE = 20

/** My reviews, newest first (spec M5-07 AC-1, AC-2). */
export function useMyReviews(page: number) {
  const query = { page, pageSize: MY_REVIEWS_PAGE_SIZE }
  const list = useQuery({
    queryKey: [...MY_REVIEWS_KEY, query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/reviews', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  return list
}

/** "Send review" or "Save review" (spec M5-07 AC-6, AC-8): one request per press; My reviews is asked again. */
export function useSaveReview(reviewId?: string) {
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (body: NewReview | ReviewChange) =>
      apiRequest(() =>
        reviewId
          ? sessionApiClient.PATCH('/api/v1/me/reviews/{id}', { params: { path: { id: reviewId } }, body })
          : sessionApiClient.POST('/api/v1/me/reviews', { body: body as NewReview }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: MY_REVIEWS_KEY }),
  })
  useSignInOn([save.error])
  return save
}

/** "Delete review" (spec M5-07 AC-9): one request; any answer asks My reviews again. */
export function useDeleteReview(id: string) {
  const client = useQueryClient()
  const remove = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/me/reviews/{id}', { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: MY_REVIEWS_KEY }),
  })
  useSignInOn([remove.error])
  return remove
}

/** The published trips for the dialog's trip choice (spec M5-07 AC-4). */
export function useTripChoices(enabled: boolean) {
  return useQuery({
    queryKey: ['public-trips', 'review-choices'],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/public/trips', { params: { query: { pageSize: 50 } } })),
    select: (answer) => answer.data.map((trip) => ({ value: trip.id, label: trip.title })),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}
