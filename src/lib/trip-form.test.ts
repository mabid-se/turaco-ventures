import { describe, expect, it } from 'vitest'

import { NARAN_DESTINATION, NARAN_TRIP } from '@/test/handlers/admin-trips'

import { createTripBody, tripChanges, tripDefaults, tripFieldOf, type TripFormInput, tripSchema } from './trip-form'

const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))

/** A whole new trip as the form holds it (strings for the number fields). */
const hunza: TripFormInput = {
  ...tripDefaults(),
  title: 'Hunza and Attabad Lake',
  categories: ['families', 'honeymoon'],
  type: 'scheduled',
  durationDays: '5',
  basePrice: '38,000',
  departureCities: ['Islamabad', ''],
  destinationIds: [NARAN_DESTINATION.id],
  description: 'Five days in **Hunza**.',
  highlights: ['Attabad Lake', ''],
}

describe('the Details form (spec M3-06 AC-4)', () => {
  it('names every missing required field', () => {
    const result = tripSchema.safeParse({ ...tripDefaults(), type: '' })

    expect(errorsOf(result)).toEqual({
      title: "Enter the trip's title",
      categories: 'Pick at least one category',
      type: 'Pick the trip type',
      durationDays: 'Enter 1 to 30 days',
      basePrice: 'Enter the base price',
      departureCities: 'Add at least one departure city',
      destinationIds: 'Pick at least one destination',
      description: 'Enter the description',
    })
  })

  it('keeps the limits of the API', () => {
    const result = tripSchema.safeParse({
      ...hunza,
      slug: 'Hunza Trip',
      durationDays: '31',
      basePrice: '0',
      departureCities: ['Lahore', 'lahore '],
      destinationIds: Array.from({ length: 11 }, (_, index) => `d${index}`),
      scheduleLabel: 'x'.repeat(81),
      bestSeason: 'x'.repeat(41),
      cardNote: 'x'.repeat(121),
      highlights: ['x'.repeat(81)],
      sortOrder: '1.5',
    })

    expect(errorsOf(result)).toEqual({
      slug: 'Use small letters, numbers and dashes, such as hunza-attabad-lake',
      durationDays: 'Enter 1 to 30 days',
      basePrice: 'Enter the base price',
      departureCities: 'Add each city once',
      destinationIds: 'Pick 10 destinations or fewer',
      scheduleLabel: 'Use 80 characters or fewer',
      bestSeason: 'Use 40 characters or fewer',
      cardNote: 'Use 120 characters or fewer',
      'highlights.0': 'Use 80 characters or fewer',
      sortOrder: 'Enter a whole number, such as 3',
    })
  })

  it('starts a new trip as an unpublished scheduled trip, and an edit from the saved trip', () => {
    expect(tripDefaults()).toMatchObject({ type: 'scheduled', isPublished: false, categories: [], sortOrder: '' })
    expect(tripDefaults(NARAN_TRIP)).toMatchObject({
      title: NARAN_TRIP.title,
      durationDays: '3',
      basePrice: '16500',
      destinationIds: [NARAN_DESTINATION.id],
      scheduleLabel: 'Every Thursday',
      sortOrder: '1',
    })
  })

  it('sends a new trip without the empty web address, lines and texts (AC-3)', () => {
    expect(createTripBody(tripSchema.parse(hunza))).toEqual({
      title: 'Hunza and Attabad Lake',
      categories: ['families', 'honeymoon'],
      type: 'scheduled',
      durationDays: 5,
      basePrice: 38000,
      departureCities: ['Islamabad'],
      destinationIds: [NARAN_DESTINATION.id],
      description: 'Five days in **Hunza**.',
      highlights: ['Attabad Lake'],
      isPublished: false,
      isFeatured: false,
      isPricePublic: false,
      sortOrder: 0,
    })
  })

  it('sends only the changed fields, a cleared text as null (AC-5)', () => {
    const saved = tripSchema.parse(tripDefaults(NARAN_TRIP))

    expect(tripChanges(saved, saved)).toEqual({})
    expect(
      tripChanges(saved, { ...saved, cardNote: '', basePrice: 17000, categories: ['families'], isPricePublic: false }),
    ).toEqual({ cardNote: null, basePrice: 17000, categories: ['families'], isPricePublic: false })
  })

  it('puts the API field names on the form fields', () => {
    expect(tripFieldOf('destinationIds')).toBe('destinationIds')
    expect(tripFieldOf('slug')).toBe('slug')
    expect(tripFieldOf('days')).toBeNull()
  })
})
