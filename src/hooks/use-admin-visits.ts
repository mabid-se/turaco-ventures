'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import { parseVisitFilters, type VisitFilters, visitFiltersSearch, visitListQuery } from '@/lib/visits'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

/**
 * `/admin/visitors` (spec M7-08 AC-2, AC-3): the filters and page live in the URL. A change adds a history entry;
 * typing in a text filter replaces it, and Back restores the earlier filters.
 */
export function useAdminVisits(initial: VisitFilters) {
  const [filters, setFilters] = useState(initial)

  useEffect(() => {
    const restore = () => setFilters(parseVisitFilters(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const update = (next: VisitFilters, how: 'push' | 'replace' = 'push') => {
    setFilters(next)
    const url = `${window.location.pathname}${visitFiltersSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  const query = visitListQuery(filters)
  const list = useQuery({
    queryKey: ['admin', 'visits', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/visits', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])

  return { filters, update, list, retry: () => void list.refetch() }
}
