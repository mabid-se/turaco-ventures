import { cache } from 'react'

import { apiClient } from './client'
import { ApiError } from './errors'
import { apiRequest } from './request'

/**
 * Server-side loaders for the public pages (spec M1-01). A failed call returns null, so the section shows its error
 * state and the rest of the page still renders; the failure is logged once with the operation name and status.
 */
async function loadList<Item>(operation: string, call: () => Promise<{ data: Item[] }>): Promise<Item[] | null> {
  try {
    return (await call()).data
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 'unknown'
    console.error(`[api] ${operation} failed (status ${status})`)
    return null
  }
}

/** The four featured trips of the landing page; shared by the hero card and the trips section in one render. */
export const getFeaturedTrips = cache(() =>
  loadList('listPublicTrips', () =>
    apiRequest(() => apiClient.GET('/api/v1/public/trips', { params: { query: { featured: true, pageSize: 4 } } })),
  ),
)

/** The five featured destinations of the landing page. */
export const getFeaturedDestinations = cache(() =>
  loadList('listPublicDestinations', () =>
    apiRequest(() =>
      apiClient.GET('/api/v1/public/destinations', { params: { query: { featured: true, pageSize: 5 } } }),
    ),
  ),
)
