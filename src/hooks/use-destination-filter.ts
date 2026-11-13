import { useState } from 'react'

import type { DestinationSort } from '@/lib/utils'

export type DestinationFilterState = { query: string; region: string | null; sort: DestinationSort }

/** `?q=hunza&region=gilgit_baltistan&sort=price`; empty values and the default sort are left out. */
function filterSearch({ query, region, sort }: DestinationFilterState): string {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query)
  if (region) params.set('region', region)
  if (sort !== 'popularity') params.set('sort', sort)
  const search = params.toString()
  return search && `?${search}`
}

/**
 * The destinations list's search, region and sort (spec M1-03 AC-3), kept in the URL so a shared link opens the same
 * view. history.replaceState updates the address without a server round trip or a history entry per key press; Next
 * keeps useSearchParams in step with it.
 */
export function useDestinationFilter(initial: DestinationFilterState) {
  const [filter, setFilter] = useState(initial)

  const update = (change: Partial<DestinationFilterState>) => {
    const next = { ...filter, ...change }
    setFilter(next)
    window.history.replaceState(null, '', `${window.location.pathname}${filterSearch(next)}`)
  }

  return {
    filter,
    setQuery: (query: string) => update({ query }),
    setRegion: (region: string | null) => update({ region }),
    setSort: (sort: DestinationSort) => update({ sort }),
    clear: () => update({ query: '', region: null, sort: 'popularity' }),
  }
}
