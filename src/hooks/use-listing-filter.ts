'use client'

import { useState } from 'react'

/**
 * One chip filter kept in the URL (spec M1-05 AC-2, AC-4): `?destination=hunza-valley` on /hotels, `?type=van` on
 * /transport, left out for "All". history.replaceState updates the address without a server round trip or a history
 * entry per press, as the destinations and trips lists do; Next keeps useSearchParams in step with it.
 */
export function useListingFilter(param: string, initial: string | null) {
  const [value, setValue] = useState(initial)

  const update = (next: string | null) => {
    setValue(next)
    const search = next ? `?${new URLSearchParams({ [param]: next }).toString()}` : ''
    window.history.replaceState(null, '', `${window.location.pathname}${search}`)
  }

  return { value, setValue: update }
}
