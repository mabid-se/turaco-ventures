import type { z } from 'zod'

import { VEHICLE_TYPE_ITEMS } from '@/lib/constants'
import type { schemas } from '@/types/schemas'

type Hotel = z.infer<typeof schemas.PublicHotelListItemDto>
type Vehicle = z.infer<typeof schemas.PublicVehicleListItemDto>

/** A chip of the hotels or transport filter: `value` null is "All" (spec M1-05 AC-2, AC-4). */
export type ListingChip = { value: string | null; name: string; count: number }

/**
 * "All" and each destination that has hotels, by its slug, most hotels first and then by name (spec M1-05 AC-2).
 * Counted on the web from the whole list (M0-16).
 */
export function hotelDestinationChips(hotels: Hotel[]): ListingChip[] {
  const chips = new Map<string, ListingChip>()
  for (const { destination } of hotels) {
    const chip = chips.get(destination.slug) ?? { value: destination.slug, name: destination.name, count: 0 }
    chips.set(destination.slug, { ...chip, count: chip.count + 1 })
  }
  const sorted = [...chips.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  return [{ value: null, name: 'All', count: hotels.length }, ...sorted]
}

/** "All" and each vehicle type that has vehicles, in VEHICLE_TYPE_ITEMS order with the chip names (spec M1-05 AC-4). */
export function vehicleTypeChips(vehicles: Vehicle[]): ListingChip[] {
  const types = VEHICLE_TYPE_ITEMS.map((item) => ({
    value: item.value,
    name: item.chip,
    count: vehicles.filter((vehicle) => vehicle.type === item.value).length,
  }))
  return [{ value: null, name: 'All', count: vehicles.length }, ...types.filter((chip) => chip.count > 0)]
}
