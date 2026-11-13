import { useState } from 'react'

import type { ListCategory, TripDates, TripFilterState, TripSort } from '@/lib/trips'

/** `?category=families&type=scheduled&sort=price`; empty values and the default sort (Next departure) are left out. */
function filterSearch({ category, type, sort }: TripFilterState): string {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (type) params.set('type', type)
  if (sort !== 'departure') params.set('sort', sort)
  const search = params.toString()
  return search && `?${search}`
}

/**
 * The trips list's category, dates and sort (spec M1-04 AC-3), kept in the URL so a shared link and the landing tiles
 * open the same view. history.replaceState updates the address without a server round trip (as in M1-03).
 */
export function useTripFilter(initial: TripFilterState) {
  const [filter, setFilter] = useState(initial)

  const update = (change: Partial<TripFilterState>) => {
    const next = { ...filter, ...change }
    setFilter(next)
    window.history.replaceState(null, '', `${window.location.pathname}${filterSearch(next)}`)
  }

  return {
    filter,
    setCategory: (category: ListCategory | null) => update({ category }),
    setType: (type: TripDates | null) => update({ type }),
    setSort: (sort: TripSort) => update({ sort }),
    clear: () => update({ category: null, type: null, sort: 'departure' }),
  }
}
