import type { components } from '@/lib/api/generated/schema'
import type { HotelDetail, HotelRate } from '@/lib/hotels'
import { z } from 'zod'

// The hotel's Details, room type and rate forms (spec M3-04 AC-3, AC-4, AC-7, AC-8): the rules with the mockup's
// words (`m3-04`) and the request bodies.

type CreateHotel = components['schemas']['CreateHotelDto']
export type HotelChanges = components['schemas']['UpdateHotelDto']
export type RoomTypeBody = components['schemas']['CreateHotelRoomTypeDto']
export type RateBody = components['schemas']['CreateHotelRateDto']

export const STAR_CHOICES = ['', '1', '2', '3', '4', '5'] as const

export const hotelSchema = z.object({
  name: z.string().trim().min(1, "Enter the hotel's name").max(120, 'Use 120 characters or fewer'),
  destinationId: z.string().min(1, 'Pick the destination'),
  address: z.string().trim().min(1, 'Enter the address').max(300, 'Use 300 characters or fewer'),
  starRating: z.enum(STAR_CHOICES),
  amenities: z.array(z.string().trim().max(60, 'Use 60 characters or fewer')).max(30, 'Use 30 amenities or fewer'),
  vendorId: z.string(),
  isPublished: z.boolean(),
  isPricePublic: z.boolean(),
})

export type HotelFormInput = z.input<typeof hotelSchema>
export type HotelFormValues = z.output<typeof hotelSchema>

export const hotelDefaults = (hotel?: HotelDetail): HotelFormInput => ({
  name: hotel?.name ?? '',
  destinationId: hotel?.destination.id ?? '',
  address: hotel?.address ?? '',
  starRating: hotel?.starRating ? (String(hotel.starRating) as HotelFormInput['starRating']) : '',
  amenities: [...(hotel?.amenities ?? [])],
  vendorId: hotel?.vendor?.id ?? '',
  isPublished: hotel?.isPublished ?? false,
  isPricePublic: hotel?.isPricePublic ?? false,
})

/** The fields the API takes, from checked form values; empty amenity lines are dropped. */
const bodyOf = (values: HotelFormValues) => ({
  name: values.name,
  destinationId: values.destinationId,
  address: values.address,
  starRating: values.starRating === '' ? null : Number(values.starRating),
  amenities: values.amenities.filter(Boolean),
  vendorId: values.vendorId || null,
  isPublished: values.isPublished,
  isPricePublic: values.isPricePublic,
})

/** `POST /admin/hotels` (AC-3): no vendor and no rating are left out. */
export function createHotelBody(values: HotelFormValues): CreateHotel {
  const { vendorId, starRating, ...body } = bodyOf(values)
  return { ...body, ...(vendorId && { vendorId }), ...(starRating !== null && { starRating }) }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Only the changed fields (AC-4); a cleared vendor or rating goes as `null`. */
export function hotelChanges(saved: HotelFormValues, current: HotelFormValues): HotelChanges {
  const before = bodyOf(saved)
  const after = bodyOf(current)
  const keys = Object.keys(after) as (keyof typeof after)[]
  return Object.fromEntries(keys.filter((key) => !same(before[key], after[key])).map((key) => [key, after[key]]))
}

/** The API's field names on the form's fields, for the 400 answers. */
export const hotelFieldOf = (apiField: string): keyof HotelFormInput | null => {
  const fields = Object.keys(hotelSchema.shape)
  return fields.includes(apiField) ? (apiField as keyof HotelFormInput) : null
}

export const roomTypeSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(60, 'Use 60 characters or fewer'),
  capacity: z
    .string()
    .trim()
    .refine((guests) => /^\d{1,2}$/.test(guests) && Number(guests) >= 1 && Number(guests) <= 20, 'Enter 1 to 20 guests')
    .transform(Number),
})

export type RoomTypeFormInput = z.input<typeof roomTypeSchema>

export const roomTypeDefaults = (roomType?: { name: string; capacity: number }): RoomTypeFormInput => ({
  name: roomType?.name ?? '',
  capacity: roomType ? String(roomType.capacity) : '2',
})

const MAX_PRICE = 10_000_000
const isRupees = (text: string, min: number) =>
  /^\d{1,8}$/.test(text) && Number(text) >= min && Number(text) <= MAX_PRICE

/** Every rule in one check, so the price and the dates are told together. Both days count. */
export const rateSchema = z
  .object({
    pricePerNight: z.string().trim(),
    costPrice: z.string().trim(),
    validFrom: z.string(),
    validTo: z.string(),
    seasonLabel: z.string().trim(),
  })
  .superRefine((rate, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (!isRupees(rate.pricePerNight, 1)) issue('pricePerNight', 'Enter the price per night')
    if (rate.costPrice && !isRupees(rate.costPrice, 0)) issue('costPrice', 'Enter the cost price in whole rupees')
    if (rate.validFrom && !rate.validTo) issue('validTo', 'Pick both dates, or neither')
    if (!rate.validFrom && rate.validTo) issue('validFrom', 'Pick both dates, or neither')
    if (rate.validFrom && rate.validTo && rate.validTo < rate.validFrom) {
      issue('validTo', 'Pick a To date on or after the From date')
    }
    if (rate.seasonLabel.length > 60) issue('seasonLabel', 'Use 60 characters or fewer')
  })

export type RateFormValues = z.output<typeof rateSchema>

export const rateDefaults = (rate?: HotelRate): RateFormValues => ({
  pricePerNight: rate ? String(rate.pricePerNight) : '',
  costPrice: rate?.costPrice != null ? String(rate.costPrice) : '',
  validFrom: rate?.validFrom ?? '',
  validTo: rate?.validTo ?? '',
  seasonLabel: rate?.seasonLabel ?? '',
})

/** The rate as the API takes it; the cost price only from the super admin (the API answers 403 otherwise). */
export const rateBody = (values: RateFormValues, showCost: boolean): RateBody => ({
  pricePerNight: Number(values.pricePerNight),
  ...(showCost && { costPrice: values.costPrice === '' ? null : Number(values.costPrice) }),
  validFrom: values.validFrom || null,
  validTo: values.validTo || null,
  seasonLabel: values.seasonLabel || null,
})
