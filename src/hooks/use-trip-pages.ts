import { useInfiniteQuery } from '@tanstack/react-query'

import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { TRIPS_API_PAGE_SIZE } from '@/lib/constants'
import type { TripFilterState } from '@/lib/trips'

type TripListPage = components['schemas']['PublicTripListResponseDto']

/** The server's first page is fresh for as long as the page itself (revalidate = 300). */
const FIVE_MINUTES = 5 * 60 * 1000

/**
 * The trips list when the API filters (100 trips or more, spec M1-04 Decision Q1): one query per filter, one page of
 * TRIPS_API_PAGE_SIZE at a time, while `page x pageSize < total`. The server's first page (by next departure, no filter)
 * is the default view's first page, so that view needs no browser call.
 */
export function useTripPages(filter: TripFilterState, firstPage: TripListPage) {
  const { category, type, sort } = filter
  const isDefaultView = !category && !type && sort === 'departure'
  const query = useInfiniteQuery({
    queryKey: ['public-trips', { category, type, sort }],
    queryFn: ({ pageParam }) =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/public/trips', {
          params: {
            query: {
              category: category ?? undefined,
              type: type ?? undefined,
              sort: sort === 'departure' ? 'next_departure' : undefined,
              page: pageParam,
              pageSize: TRIPS_API_PAGE_SIZE,
            },
          },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined),
    initialData: isDefaultView ? { pages: [firstPage], pageParams: [1] } : undefined,
    staleTime: FIVE_MINUTES,
  })

  return {
    trips: query.data?.pages.flatMap((page) => page.data) ?? [],
    total: query.data?.pages[0]?.meta.total ?? 0,
    isLoading: query.isPending,
    isError: query.isError && !query.data,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreFailed: query.isFetchNextPageError,
    loadMore: () => {
      if (!query.isFetching) void query.fetchNextPage()
    },
    retry: () => {
      void query.refetch()
    },
  }
}
