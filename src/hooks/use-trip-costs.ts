'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { useItemByAddress } from '@/hooks/use-item-by-address'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import type { CostBody, CostChanges } from '@/lib/trip-costs'

/** Apart from the trips' key: a cost is never part of a trip's own data (API M9-01 AC-9). */
const TRIP_COSTS_KEY = ['admin', 'trip-costs'] as const
const listKey = (tripId: string) => [...TRIP_COSTS_KEY, 'trip', tripId]

/** A trip's price now, its cost versions and other companies' prices (spec M9-01 AC-1). */
export function useTripCosts(address: string) {
  const costs = useItemByAddress({
    address,
    keyOf: listKey,
    fetchItem: (id) =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips/{id}/costs', { params: { path: { id } } })),
    idOf: (item) => item.tripId,
    readableOf: (item) => item.tripSlug,
  })
  useSignInOn([costs.error])
  return costs
}

/** One version, to edit it (AC-6): always asked again, so the form never starts from older numbers. */
export function useTripCost(id: string) {
  const version = useQuery({
    queryKey: [...TRIP_COSTS_KEY, 'version', id],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/trip-costs/{id}', { params: { path: { id } } })),
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
  useSignInOn([version.error])
  return version
}

/** Every save below stays busy until the cards show the new data; all other admin data counts as old (spec M9-05). */
const refreshed = (tripId: string) => ({ waitFor: listKey(tripId) })

/** "Save version" (AC-6): a new version, or the changes of the one with this id. */
export function useSaveTripCost(tripId: string) {
  const save = useMutation({
    meta: refreshed(tripId),
    mutationFn: (sent: { body: CostBody } | { id: string; changes: CostChanges }) =>
      apiRequest(() =>
        'id' in sent
          ? sessionApiClient.PATCH('/api/v1/admin/trip-costs/{id}', {
              params: { path: { id: sent.id } },
              body: sent.changes,
            })
          : sessionApiClient.POST('/api/v1/admin/trips/{id}/costs', {
              params: { path: { id: tripId } },
              body: sent.body,
            }),
      ),
  })
  useSignInOn([save.error])
  return save
}

export function useCopyTripCost(tripId: string) {
  const copy = useMutation({
    meta: refreshed(tripId),
    mutationFn: (id: string) =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/trip-costs/{id}/duplicate', { params: { path: { id } } })),
  })
  useSignInOn([copy.error])
  return copy
}

export function useArchiveTripCost(tripId: string) {
  const archive = useMutation({
    meta: { ...refreshed(tripId), archived: true },
    mutationFn: (id: string) =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/trip-costs/{id}', { params: { path: { id } } })),
  })
  useSignInOn([archive.error])
  return archive
}

/** "Use this price" (AC-7): the one save here that visitors see. */
export function useUseTripCostPrice(tripId: string) {
  const change = useMutation({
    meta: { ...refreshed(tripId), updatesWebsite: true },
    mutationFn: ({ id, cityId }: { id: string; cityId: string }) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/trip-costs/{id}/use-price', {
          params: { path: { id } },
          body: { cityId },
        }),
      ),
  })
  useSignInOn([change.error])
  return change
}

export function useSaveCompanyPrices(tripId: string) {
  const save = useMutation({
    meta: refreshed(tripId),
    mutationFn: (body: components['schemas']['ReplaceCompanyPricesDto']) =>
      apiRequest(() =>
        sessionApiClient.PUT('/api/v1/admin/trips/{id}/company-prices', { params: { path: { id: tripId } }, body }),
      ),
  })
  useSignInOn([save.error])
  return save
}

const versionInUrl = () => new URLSearchParams(window.location.search).get('version')

/**
 * What the cost page shows: the cards (null), a new version (`new`) or one version's id. It is kept in the URL, so the
 * browser's Back button goes from a version to the cards.
 */
export function useCostView(initial: string | null) {
  const [view, setView] = useState({ version: initial, hasMoved: false })

  useEffect(() => {
    const follow = () => setView({ version: versionInUrl(), hasMoved: true })
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [])

  return {
    ...view,
    open: (version: string | null) => {
      const search = version ? `?version=${encodeURIComponent(version)}` : ''
      window.history.pushState(null, '', `${window.location.pathname}${search}`)
      setView({ version, hasMoved: true })
    },
  }
}
