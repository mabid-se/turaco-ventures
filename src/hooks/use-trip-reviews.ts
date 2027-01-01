'use client'

import { apiRequest, sessionApiClient } from '@/lib/api'
import type { PublicReviewList } from '@/lib/api/public'
import { TRIP_REVIEWS_PAGE_SIZE } from '@/lib/review'
import { useInfiniteQuery } from '@tanstack/react-query'

const nextPage = ({ meta }: PublicReviewList) => (meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined)

/**
 * A trip's reviews (spec M5-09 AC-2, AC-4, AC-7): the first page comes from the server; "Show more reviews" adds the
 * next page from the browser. When the server's call failed, "Try again" loads the first page here.
 */
export function useTripReviews(slug: string, first: PublicReviewList | null) {
  const query = useInfiniteQuery({
    queryKey: ['public', 'reviews', slug],
    queryFn: ({ pageParam }) =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/public/reviews', {
          params: { query: { trip: slug, page: pageParam, pageSize: TRIP_REVIEWS_PAGE_SIZE } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    initialData: first ? { pages: [first], pageParams: [1] } : undefined,
    enabled: false,
    staleTime: Infinity,
    retry: false,
  })
  const pages = query.data?.pages ?? []
  return {
    reviews: pages.flatMap((page) => page.data),
    summary: pages[0]?.summary ?? null,
    hasData: pages.length > 0,
    isLoading: query.isFetching && pages.length === 0,
    retry: () => query.refetch(),
    hasMore: query.hasNextPage,
    showMore: () => query.fetchNextPage(),
    isLoadingMore: query.isFetchingNextPage,
    moreError: query.isFetchNextPageError ? query.error : null,
  }
}
