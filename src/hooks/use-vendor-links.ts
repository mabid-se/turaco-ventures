'use client'

import { useSignInOn, VENDORS_QUERY_KEY } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import { VEHICLE_TYPE_LABELS } from '@/lib/vehicles'
import type { LinkKind, LinkRow } from '@/lib/vendors'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Linking a vendor's hotels and vehicles (spec M3-02b AC-1 to AC-5): the link is the hotel's or vehicle's `vendorId`
// (API M3-03, M3-04), so no vendor route changes.

const OPTIONS_KEY = (kind: LinkKind) => ['admin', `${kind}s`, 'link-options'] as const

/** The active hotels or vehicles to pick from, 50 at most, searched in the list itself: "place" is the destination or type. */
async function linkRows(kind: LinkKind): Promise<LinkRow[]> {
  const query = { page: 1, pageSize: 50, archived: false }
  if (kind === 'hotel') {
    const hotels = await apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels', { params: { query } }))
    return hotels.data.map((row) => ({ id: row.id, name: row.name, place: row.destination.name, vendor: row.vendor }))
  }
  const vehicles = await apiRequest(() => sessionApiClient.GET('/api/v1/admin/vehicles', { params: { query } }))
  return vehicles.data.map((row) => ({
    id: row.id,
    name: row.name,
    place: VEHICLE_TYPE_LABELS[row.type],
    vendor: row.vendor,
  }))
}

export function useLinkOptions(kind: LinkKind) {
  const options = useQuery({ queryKey: OPTIONS_KEY(kind), queryFn: () => linkRows(kind) })
  useSignInOn([options.error])
  return options
}

/** `PATCH` the hotel or vehicle with its new `vendorId`; the answer is not read. */
async function setVendor(kind: LinkKind, { id, vendorId }: LinkChange) {
  const options = { params: { path: { id } }, body: { vendorId } }
  if (kind === 'hotel') await apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/hotels/{id}', options))
  else await apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/vehicles/{id}', options))
}

type LinkChange = { id: string; vendorId: string | null }

/** Links a hotel or vehicle to the vendor, or unlinks it with `null`; the vendor and the pick lists are asked again. */
export function useLinkChange(kind: LinkKind) {
  const client = useQueryClient()
  const change = useMutation({
    mutationFn: (change: LinkChange) => setVendor(kind, change),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: VENDORS_QUERY_KEY })
      void client.invalidateQueries({ queryKey: OPTIONS_KEY(kind) })
    },
  })
  useSignInOn([change.error])
  return change
}
