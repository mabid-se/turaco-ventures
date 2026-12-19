import { z } from 'zod'

import { richTextSchema } from '@/lib/rich-text'

import type { components } from '@/lib/api/generated/schema'
import { isCreatedByValue } from '@/lib/content-list'
import { formatPKR } from '@/lib/format/formatPKR'
import { rateValidity } from '@/lib/rates'

// Vehicles (API M3-04) and the transport panel (spec M3-05): the types, the list's chips, the page's lines and the
// Details form, with the texts of the mockups `m3-07` and `m3-05`.

export type VehicleType = components['schemas']['VehicleType']
export type VehicleRow = components['schemas']['AdminVehicleListItemDto']
export type VehicleDetail = components['schemas']['AdminVehicleDetailDto']
export type VehicleRate = VehicleDetail['rates'][number]
type CreateVehicle = components['schemas']['CreateVehicleDto']
export type VehicleChanges = components['schemas']['UpdateVehicleDto']

/** The API's type order with the mockup's names ("Van (Hiace)", "4x4 jeep"). */
export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  car: 'Car',
  van: 'Van (Hiace)',
  jeep: '4x4 jeep',
  coaster: 'Coaster',
  bus: 'Bus',
}

export const VEHICLE_STATUS_LABELS = {
  published: 'Published',
  draft: 'Draft',
  price_shown: 'Price shown',
  price_hidden: 'Price hidden',
} as const

/** The list's chips with the API's names: Type and Status, each with Include or Exclude (AC-2). */
export const VEHICLE_CHIPS = {
  type: Object.keys(VEHICLE_TYPE_LABELS),
  status: Object.keys(VEHICLE_STATUS_LABELS),
  createdBy: isCreatedByValue,
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const vehicleCountLine = (total: number) => plural(total, 'vehicle', 'vehicles')

export const seatsText = (capacity: number) => plural(capacity, 'passenger', 'passengers')

/** The lowest day price of every rate, from the API's rates; never saved. */
export const lowestDayRate = (vehicle: Pick<VehicleDetail, 'rates'>) =>
  vehicle.rates.length === 0 ? null : Math.min(...vehicle.rates.map((rate) => rate.pricePerDay))

const fromLine = (price: number) => `from ${formatPKR(price)} a day`
const statusWord = (vehicle: Pick<VehicleDetail, 'isPublished'>) => (vehicle.isPublished ? 'Published' : 'Draft')

/** "4x4 jeep · 6 passengers · vendor TVN-003": under the vehicle's name. */
export const vehicleHeaderLine = (vehicle: VehicleDetail) =>
  [VEHICLE_TYPE_LABELS[vehicle.type], seatsText(vehicle.capacity), vehicle.vendor && `vendor ${vehicle.vendor.code}`]
    .filter(Boolean)
    .join(' · ')

/** "4x4 jeep · 6 passengers · vendor TVN-003 · Published": the Details summary. */
export const vehicleDetailsLine = (vehicle: VehicleDetail) => `${vehicleHeaderLine(vehicle)} · ${statusWord(vehicle)}`

/** "Published · from PKR 18,000 a day · 6 passengers": the closed At a glance card below 1280 px. */
export function vehicleGlanceLine(vehicle: VehicleDetail) {
  const lowest = lowestDayRate(vehicle)
  return [statusWord(vehicle), lowest !== null && fromLine(lowest), seatsText(vehicle.capacity)]
    .filter(Boolean)
    .join(' · ')
}

/** "4x4 jeep · up to 6 passengers" in At a glance. */
export const typeAndSeats = (vehicle: VehicleDetail) =>
  `${VEHICLE_TYPE_LABELS[vehicle.type]} · up to ${seatsText(vehicle.capacity)}`

const dayRates = (vehicle: VehicleDetail) => plural(vehicle.rates.length, 'day rate', 'day rates')

/** "2 day rates · from PKR 18,000 a day": the Day rates summary (AC-6). */
export function ratesSummary(vehicle: VehicleDetail) {
  const lowest = lowestDayRate(vehicle)
  if (lowest === null) return 'No day rate yet'
  return `${dayRates(vehicle)} · ${fromLine(lowest)}`
}

/** "Rates and photos" in At a glance: "2 day rates · 3 photos". */
export const ratesAndPhotosLine = (vehicle: VehicleDetail) =>
  `${dayRates(vehicle)} · ${plural(vehicle.images.length, 'photo', 'photos')}`

/** What the vehicle card shows: the lowest day rate, or "Ask for price". */
export function vehicleWebsitePrice(vehicle: VehicleDetail) {
  const lowest = lowestDayRate(vehicle)
  if (!vehicle.isPricePublic || lowest === null) return 'Ask for price'
  return `From ${formatPKR(lowest)} a day`
}

/** The "Rate saved" toast's line (AC-7): "PKR 22,000 a day from June 1st, 2027 to August 31st, 2027." */
export function dayRateSavedLine(rate: VehicleRate) {
  const price = `${formatPKR(rate.pricePerDay)} a day`
  if (!rate.validFrom || !rate.validTo) return `${price}, always.`
  return `${price} from ${rateValidity(rate)}.`
}

/** "Ready for the website" in At a glance (AC-8). */
export function vehicleReadyChecks(vehicle: VehicleDetail) {
  const captioned = vehicle.images.filter((image) => image.caption).length
  return [
    { label: 'Description and features', done: Boolean(vehicle.description.trim()) && vehicle.features.length > 0 },
    { label: 'A cover photo', done: vehicle.images.length > 0 },
    { label: 'A day rate', done: vehicle.rates.length > 0 },
    {
      label: `Captions on every photo (${captioned} of ${vehicle.images.length})`,
      done: captioned === vehicle.images.length,
    },
  ]
}

const isType = (value: string): value is VehicleType => value in VEHICLE_TYPE_LABELS

/** The Details form (AC-3, AC-4) with the mockup's words. */
export const vehicleSchema = z.object({
  name: z.string().trim().min(1, "Enter the vehicle's name").max(120, 'Use 120 characters or fewer'),
  type: z
    .string()
    .refine(isType, 'Pick the vehicle type')
    .transform((type) => type as VehicleType),
  capacity: z
    .string()
    .trim()
    .refine((seats) => /^\d{1,2}$/.test(seats) && Number(seats) >= 1 && Number(seats) <= 60, 'Enter 1 to 60 seats')
    .transform(Number),
  description: richTextSchema({
    max: 1000,
    required: 'Enter the description',
    tooLong: 'Use 1,000 characters or fewer',
  }),
  features: z.array(z.string().trim().max(60, 'Use 60 characters or fewer')).max(20, 'Use 20 features or fewer'),
  vendorId: z.string(),
  isPublished: z.boolean(),
  isPricePublic: z.boolean(),
})

export type VehicleFormInput = z.input<typeof vehicleSchema>
export type VehicleFormValues = z.output<typeof vehicleSchema>

export const vehicleDefaults = (vehicle?: VehicleDetail): VehicleFormInput => ({
  name: vehicle?.name ?? '',
  type: vehicle?.type ?? '',
  capacity: vehicle ? String(vehicle.capacity) : '',
  description: vehicle?.description ?? '',
  features: [...(vehicle?.features ?? [])],
  vendorId: vehicle?.vendor?.id ?? '',
  isPublished: vehicle?.isPublished ?? false,
  isPricePublic: vehicle?.isPricePublic ?? false,
})

/** The fields the API takes, from checked form values; empty feature lines are dropped. */
const bodyOf = (values: VehicleFormValues) => ({
  ...values,
  features: values.features.filter(Boolean),
  vendorId: values.vendorId || null,
})

/** `POST /admin/vehicles` (AC-3): no vendor is left out. */
export function createVehicleBody(values: VehicleFormValues): CreateVehicle {
  const { vendorId, ...body } = bodyOf(values)
  return { ...body, ...(vendorId && { vendorId }) }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Only the changed fields (AC-4); a cleared vendor goes as `null`. */
export function vehicleChanges(saved: VehicleFormValues, current: VehicleFormValues): VehicleChanges {
  const before = bodyOf(saved)
  const after = bodyOf(current)
  const keys = Object.keys(after) as (keyof typeof after)[]
  return Object.fromEntries(keys.filter((key) => !same(before[key], after[key])).map((key) => [key, after[key]]))
}

/** The API's field names on the form's fields, for the 400 answers. */
export const vehicleFieldOf = (apiField: string): keyof VehicleFormInput | null =>
  apiField in vehicleSchema.shape ? (apiField as keyof VehicleFormInput) : null
