'use client'

import { type ContentQuery, useContentList } from '@/hooks/use-content-list'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import { ADMIN_REVIEW_CHIPS, toReviewQuery } from '@/lib/review'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type AdminReview = components['schemas']['AdminReviewDto']
export type ReviewModeration = components['schemas']['ModerateReviewDto']

const REVIEWS_KEY = ['admin', 'reviews'] as const
type ListQuery = operations['listReviews']['parameters']['query']

const fetchReviewsPage = (query: ContentQuery) =>
  apiRequest(() =>
    sessionApiClient.GET('/api/v1/admin/reviews', { params: { query: toReviewQuery(query) as ListQuery } }),
  )

/** `/admin/reviews` (spec M5-08 AC-2, AC-3): chips and page in the URL; "3 waiting" is the pending `meta.total`. */
export function useAdminReviewList(initial: ContentListState<typeof ADMIN_REVIEW_CHIPS>) {
  const content = useContentList({
    queryKey: REVIEWS_KEY,
    chips: ADMIN_REVIEW_CHIPS,
    initial,
    fetchPage: fetchReviewsPage,
    withTabs: false,
  })
  const waiting = useQuery({
    queryKey: [...REVIEWS_KEY, 'waiting'],
    queryFn: () => fetchReviewsPage({ page: 1, pageSize: 1, status: ['pending'] }),
    select: (answer) => answer.meta.total,
  })
  return { ...content, waiting: waiting.data }
}

/** Publish, reject with a reason or feature (spec M5-08 AC-5 to AC-7): one request per press; the list reloads. */
export function useModerateReview(id: string) {
  const client = useQueryClient()
  const moderate = useMutation({
    meta: { updatesWebsite: true, waitFor: REVIEWS_KEY },
    mutationFn: (body: ReviewModeration) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/reviews/{id}', { params: { path: { id } }, body })),
    onError: () => client.invalidateQueries({ queryKey: REVIEWS_KEY }),
  })
  useSignInOn([moderate.error])
  return moderate
}
