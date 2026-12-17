import type { components } from '@/lib/api/generated/schema'
import type { DestinationDetail, DestinationRegion, SeasonMonth } from '@/lib/destinations'
import { z } from 'zod'

import { richTextSchema } from '@/lib/rich-text'

// The destination's Details and attractions forms (spec M3-03 AC-4 to AC-8, AC-10): the rules with the mockup's words
// and the request bodies.

type CreateDestination = components['schemas']['CreateDestinationDto']
export type DestinationChanges = components['schemas']['UpdateDestinationDto']
type AttractionInput = components['schemas']['ReplaceDestinationAttractionsDto']['attractions'][number]

export type Point = { latitude: number; longitude: number }

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`
const LOCATION_PATTERNS = [
  new RegExp(String.raw`mlat=${NUMBER}&mlon=${NUMBER}`),
  new RegExp(String.raw`[?&](?:q|ll|query)=${NUMBER},\s*${NUMBER}`),
  new RegExp(String.raw`@${NUMBER},${NUMBER}`),
  new RegExp(String.raw`#map=\d+/${NUMBER}/${NUMBER}`),
  new RegExp(String.raw`^\s*${NUMBER}\s*[,\s]\s*${NUMBER}\s*$`),
]

/** A point from coordinates or a Google Maps or OpenStreetMap link; `null` when there is none on the map (AC-8). */
export function parseLocation(text: string): Point | null {
  for (const pattern of LOCATION_PATTERNS) {
    const match = pattern.exec(text)
    if (!match) continue
    const latitude = Number(match[1])
    const longitude = Number(match[2])
    if (Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) return { latitude, longitude }
    return null
  }
  return null
}

export const formatLocation = (latitude: number, longitude: number) => `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`

export const NO_PLACE_MESSAGE =
  'We could not find a place in this link. Paste coordinates such as 34.9086, 73.6508, or pick on the map.'
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const destinationSchema = z.object({
  name: z.string().trim().min(1, "Enter the destination's name").max(100, 'Use 100 characters or fewer'),
  region: z
    .union([z.enum(['gilgit_baltistan', 'khyber_pakhtunkhwa', 'azad_kashmir', 'punjab']), z.literal('')])
    .refine((region) => region !== '', 'Choose a region'),
  slug: z
    .string()
    .trim()
    .max(80, 'Use 80 characters or fewer')
    .refine((slug) => slug === '' || SLUG.test(slug), 'Use small letters, numbers and dashes, such as naran-kaghan'),
  summary: z.string().trim().min(1, 'Enter a short summary').max(300, 'Use 300 characters or fewer'),
  description: richTextSchema({
    max: 10000,
    required: 'Enter the description',
    tooLong: 'Use 10,000 characters or fewer',
  }),
  seasonMonths: z
    .array(z.enum(['best', 'possible', 'closed']))
    .length(12)
    .refine((months) => months.includes('best'), 'Mark at least one best month'),
  travelTips: z.array(z.string().trim().max(200, 'Use 200 characters or fewer')).max(20, 'Use 20 tips or fewer'),
  location: z
    .string()
    .trim()
    .refine((text) => text === '' || parseLocation(text) !== null, NO_PLACE_MESSAGE),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z
    .string()
    .trim()
    .refine((order) => order === '' || /^\d{1,4}$/.test(order), 'Enter a whole number, such as 3'),
})

export type DestinationFormInput = z.input<typeof destinationSchema>
export type DestinationFormValues = z.output<typeof destinationSchema>

const ALL_POSSIBLE: SeasonMonth[] = Array.from({ length: 12 }, () => 'possible')

export const destinationDefaults = (destination?: DestinationDetail): DestinationFormInput => ({
  name: destination?.name ?? '',
  region: destination?.region ?? '',
  slug: destination?.slug ?? '',
  summary: destination?.summary ?? '',
  description: destination?.description ?? '',
  seasonMonths: destination ? [...destination.seasonMonths] : [...ALL_POSSIBLE],
  travelTips: [...(destination?.travelTips ?? [])],
  location:
    destination?.latitude != null && destination.longitude != null
      ? formatLocation(destination.latitude, destination.longitude)
      : '',
  isPublished: destination?.isPublished ?? false,
  isFeatured: destination?.isFeatured ?? false,
  sortOrder: destination ? String(destination.sortOrder) : '',
})

/** The fields the API takes, from checked form values; empty tips are dropped. */
function bodyOf(values: DestinationFormValues) {
  const point = values.location ? parseLocation(values.location) : null
  return {
    name: values.name,
    region: values.region as DestinationRegion,
    slug: values.slug || undefined,
    summary: values.summary,
    description: values.description,
    seasonMonths: values.seasonMonths,
    travelTips: values.travelTips.filter(Boolean),
    latitude: point?.latitude ?? null,
    longitude: point?.longitude ?? null,
    isPublished: values.isPublished,
    isFeatured: values.isFeatured,
    sortOrder: values.sortOrder === '' ? undefined : Number(values.sortOrder),
  }
}

/**
 * `POST /admin/destinations` (AC-4): the web address and the point left out when empty (the API makes the address);
 * an empty order is the API's default, 0.
 */
export function createDestinationBody(values: DestinationFormValues): CreateDestination {
  const { slug, latitude, longitude, sortOrder, ...body } = bodyOf(values)
  return {
    ...body,
    ...(slug && { slug }),
    ...(latitude !== null && longitude !== null && { latitude, longitude }),
    sortOrder: sortOrder ?? 0,
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Only the changed fields (AC-5); the point goes as a pair, a cleared one as two nulls. A cleared order is kept. */
export function destinationChanges(saved: DestinationFormValues, current: DestinationFormValues): DestinationChanges {
  const before = bodyOf(saved)
  const after = bodyOf(current)
  const changes: Record<string, unknown> = {}
  for (const key of Object.keys(after) as (keyof typeof after)[]) {
    if (key === 'latitude' || key === 'longitude' || after[key] === undefined) continue
    if (!same(before[key], after[key])) changes[key] = after[key]
  }
  if (before.latitude !== after.latitude || before.longitude !== after.longitude) {
    changes.latitude = after.latitude
    changes.longitude = after.longitude
  }
  return changes as DestinationChanges
}

/** The API's field names on the form's fields, for the 400 and 409 answers. */
export const destinationFieldOf = (apiField: string): keyof DestinationFormInput | null => {
  if (apiField === 'latitude' || apiField === 'longitude') return 'location'
  const fields = Object.keys(destinationSchema.shape)
  return fields.includes(apiField) ? (apiField as keyof DestinationFormInput) : null
}

export const attractionSchema = z.object({
  name: z.string().trim().min(1, "Enter the attraction's name").max(120, 'Use 120 characters or fewer'),
  description: z.string().trim().min(1, 'Enter a short description').max(1000, 'Use 1,000 characters or fewer'),
  imageUrl: z.string(),
})

export type AttractionDraft = z.output<typeof attractionSchema> & { id?: string }

/** `PUT …/attractions` (AC-10): the whole list in order, kept rows with their id, no empty photo. */
export const attractionsBody = (
  rows: readonly { id?: string; name: string; description: string; imageUrl?: string | null }[],
): { attractions: AttractionInput[] } => ({
  attractions: rows.map((row) => ({
    ...(row.id && { id: row.id }),
    name: row.name.trim(),
    description: row.description.trim(),
    ...(row.imageUrl && { imageUrl: row.imageUrl }),
  })),
})
