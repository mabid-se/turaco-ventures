import { z } from 'zod'

import { richTextSchema } from '@/lib/rich-text'

import type { components } from '@/lib/api/generated/schema'
import {
  isListCategory,
  TRIP_CHIPS,
  TRIP_TYPE_LABELS,
  type TripDetail,
  type TripListCategory,
  type TripType,
} from '@/lib/trips-admin'

// The trip's Details form (spec M3-06 AC-3 to AC-5): the rules with the mockup's words and the request bodies.

type CreateTrip = components['schemas']['CreateTripDto']
export type TripChanges = components['schemas']['UpdateTripDto']

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isType = (value: string): value is TripType => value in TRIP_TYPE_LABELS
const optionalText = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer`)
const filled = (lines: readonly string[]) => lines.filter(Boolean)

/** The Details form (AC-4) with the mockup's words. */
export const tripSchema = z.object({
  title: z.string().trim().min(1, "Enter the trip's title").max(120, 'Use 120 characters or fewer'),
  slug: z
    .string()
    .trim()
    .max(80, 'Use 80 characters or fewer')
    .refine(
      (slug) => slug === '' || SLUG.test(slug),
      'Use small letters, numbers and dashes, such as hunza-attabad-lake',
    ),
  categories: z
    .array(z.enum(TRIP_CHIPS.category as [TripListCategory, ...TripListCategory[]]))
    .min(1, 'Pick at least one category'),
  type: z
    .string()
    .refine(isType, 'Pick the trip type')
    .transform((type) => type as TripType),
  durationDays: z
    .string()
    .trim()
    .refine((days) => /^\d{1,2}$/.test(days) && Number(days) >= 1 && Number(days) <= 30, 'Enter 1 to 30 days')
    .transform(Number),
  basePrice: z
    .string()
    .trim()
    .refine(
      (price) => /^\d{1,3}(,?\d{3})*$/.test(price) && Number(price.replaceAll(',', '')) >= 1,
      'Enter the base price',
    )
    .transform((price) => Number(price.replaceAll(',', ''))),
  departureCities: z
    .array(optionalText(60))
    .refine((cities) => filled(cities).length > 0, 'Add at least one departure city')
    .refine((cities) => filled(cities).length <= 5, 'Use 5 cities or fewer')
    .refine(
      (cities) => new Set(filled(cities).map((city) => city.toLowerCase())).size === filled(cities).length,
      'Add each city once',
    ),
  destinationIds: z.array(z.string()).min(1, 'Pick at least one destination').max(10, 'Pick 10 destinations or fewer'),
  description: richTextSchema({
    max: 10000,
    required: 'Enter the description',
    tooLong: 'Use 10,000 characters or fewer',
  }),
  scheduleLabel: optionalText(80),
  bestSeason: optionalText(40),
  cardNote: optionalText(120),
  highlights: z.array(optionalText(80)).max(10, 'Use 10 highlights or fewer'),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  isPricePublic: z.boolean(),
  sortOrder: z
    .string()
    .trim()
    .refine((order) => order === '' || /^\d{1,4}$/.test(order), 'Enter a whole number, such as 3'),
})

export type TripFormInput = z.input<typeof tripSchema>
export type TripFormValues = z.output<typeof tripSchema>

/** A new trip starts as an unpublished scheduled trip (mockup `m3-06` "new"); an edit from the saved trip. */
export const tripDefaults = (trip?: TripDetail): TripFormInput => ({
  title: trip?.title ?? '',
  slug: trip?.slug ?? '',
  categories: (trip?.categories ?? []).filter(isListCategory),
  type: trip?.type ?? 'scheduled',
  durationDays: trip ? String(trip.durationDays) : '',
  basePrice: trip ? String(trip.basePrice) : '',
  departureCities: [...(trip?.departureCities ?? [])],
  destinationIds: (trip?.destinations ?? []).map((destination) => destination.id),
  description: trip?.description ?? '',
  scheduleLabel: trip?.scheduleLabel ?? '',
  bestSeason: trip?.bestSeason ?? '',
  cardNote: trip?.cardNote ?? '',
  highlights: [...(trip?.highlights ?? [])],
  isPublished: trip?.isPublished ?? false,
  isFeatured: trip?.isFeatured ?? false,
  isPricePublic: trip?.isPricePublic ?? false,
  sortOrder: trip ? String(trip.sortOrder) : '',
})

/** The fields the API takes, from checked form values: empty lines dropped, empty texts as `null`. */
const bodyOf = (values: TripFormValues) => ({
  ...values,
  slug: values.slug || undefined,
  departureCities: filled(values.departureCities),
  highlights: filled(values.highlights),
  scheduleLabel: values.scheduleLabel || null,
  bestSeason: values.bestSeason || null,
  cardNote: values.cardNote || null,
  sortOrder: values.sortOrder === '' ? undefined : Number(values.sortOrder),
})

/** `POST /admin/trips` (AC-3): the empty web address and texts left out (the API makes the address); order 0. */
export function createTripBody(values: TripFormValues): CreateTrip {
  const { slug, scheduleLabel, bestSeason, cardNote, sortOrder, ...body } = bodyOf(values)
  return {
    ...body,
    ...(slug && { slug }),
    ...(scheduleLabel && { scheduleLabel }),
    ...(bestSeason && { bestSeason }),
    ...(cardNote && { cardNote }),
    sortOrder: sortOrder ?? 0,
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Only the changed fields (AC-5); a cleared text goes as `null`, a cleared web address or order is kept. */
export function tripChanges(saved: TripFormValues, current: TripFormValues): TripChanges {
  const before = bodyOf(saved)
  const after = bodyOf(current)
  const keys = Object.keys(after) as (keyof typeof after)[]
  return Object.fromEntries(
    keys.filter((key) => after[key] !== undefined && !same(before[key], after[key])).map((key) => [key, after[key]]),
  )
}

/** The API's field names on the form's fields, for the 400 and 409 answers. */
export const tripFieldOf = (apiField: string): keyof TripFormInput | null =>
  apiField in tripSchema.shape ? (apiField as keyof TripFormInput) : null
