import type { components } from '@/lib/api/generated/schema'

// Vehicles (API M3-04): the names staff see for each type. The transport panel (spec M3-05) adds its list and form here.

export type VehicleType = components['schemas']['VehicleType']

/** The API's type order with the mockup's names ("Van (Hiace)", "4x4 jeep"). */
export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  car: 'Car',
  van: 'Van (Hiace)',
  jeep: '4x4 jeep',
  coaster: 'Coaster',
  bus: 'Bus',
}
