import { describe, expect, it } from 'vitest'

import { NARAN } from '@/test/handlers/admin-destinations'

import {
  attractionSchema,
  attractionsBody,
  createDestinationBody,
  destinationChanges,
  destinationDefaults,
  type DestinationFormInput,
  destinationSchema,
  formatLocation,
  parseLocation,
} from './destination-form'

const messagesOf = (values: DestinationFormInput) => {
  const result = destinationSchema.safeParse(values)
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}
const output = (values: DestinationFormInput) => destinationSchema.parse(values)

describe('the location field (spec M3-03 AC-8)', () => {
  it('reads coordinates and the common map links', () => {
    const naran = { latitude: 34.9086, longitude: 73.6508 }
    expect(parseLocation('34.9086, 73.6508')).toEqual(naran)
    expect(parseLocation('34.9086 73.6508')).toEqual(naran)
    expect(parseLocation('https://www.google.com/maps?q=34.9086,73.6508')).toEqual(naran)
    expect(parseLocation('https://www.google.com/maps/place/Naran/@34.9086,73.6508,13z')).toEqual(naran)
    expect(parseLocation('https://www.openstreetmap.org/?mlat=34.9086&mlon=73.6508#map=12/34.9/73.6')).toEqual(naran)
    expect(parseLocation('https://www.openstreetmap.org/#map=13/34.9086/73.6508')).toEqual(naran)
  })

  it('finds nothing in text without a point, or with one off the map', () => {
    expect(parseLocation('Naran bazaar')).toBeNull()
    expect(parseLocation('134.9, 73.6')).toBeNull()
  })

  it('writes a point back with four decimals', () => {
    expect(formatLocation(34.90861234, 73.65)).toBe('34.9086, 73.6500')
  })
})

describe('the Details form (spec M3-03 AC-4, AC-5)', () => {
  it('starts empty for a new destination, with every month possible', () => {
    const empty = destinationDefaults()
    expect(empty).toMatchObject({ name: '', region: '', slug: '', summary: '', description: '', location: '' })
    expect(empty.seasonMonths).toHaveLength(12)
    expect(new Set(empty.seasonMonths)).toEqual(new Set(['possible']))
    expect(empty).toMatchObject({ isPublished: false, isFeatured: false, sortOrder: '' })
  })

  it('starts from the saved destination when editing', () => {
    expect(destinationDefaults(NARAN)).toMatchObject({
      name: 'Naran & Kaghan',
      region: 'khyber_pakhtunkhwa',
      slug: 'naran-kaghan',
      travelTips: ['Carry cash', 'Start early'],
      location: '34.9086, 73.6508',
      isPublished: true,
      sortOrder: '1',
    })
  })

  it('asks for the name, region, summary, description and a best month, with the mockup words', () => {
    expect(messagesOf(destinationDefaults())).toEqual({
      name: "Enter the destination's name",
      region: 'Choose a region',
      summary: 'Enter a short summary',
      description: 'Enter the description',
      seasonMonths: 'Mark at least one best month',
    })
  })

  it('refuses a location without a point, and a web address with spaces or capitals', () => {
    const values = { ...destinationDefaults(NARAN), location: 'Naran bazaar', slug: 'Naran Kaghan' }

    expect(messagesOf(values)).toEqual({
      location:
        'We could not find a place in this link. Paste coordinates such as 34.9086, 73.6508, or pick on the map.',
      slug: 'Use small letters, numbers and dashes, such as naran-kaghan',
    })
  })

  it('sends a new destination without the empty web address and point, order 0, and no empty tips', () => {
    const values = {
      ...destinationDefaults(),
      name: ' Kumrat Valley ',
      region: 'khyber_pakhtunkhwa' as const,
      summary: 'Forests and the Kumrat river.',
      description: '**Quiet** valley.',
      seasonMonths: destinationDefaults(NARAN).seasonMonths,
      travelTips: [' Jeep only ', '  '],
    }

    expect(createDestinationBody(output(values))).toEqual({
      name: 'Kumrat Valley',
      region: 'khyber_pakhtunkhwa',
      summary: 'Forests and the Kumrat river.',
      description: '**Quiet** valley.',
      seasonMonths: NARAN.seasonMonths,
      travelTips: ['Jeep only'],
      isPublished: false,
      isFeatured: false,
      sortOrder: 0,
    })
  })

  it('sends only the changed fields, the point as a pair and a cleared one as two nulls', () => {
    const saved = output(destinationDefaults(NARAN))
    const moved = output({ ...destinationDefaults(NARAN), location: '35.0, 73.7', isFeatured: false })
    const cleared = output({ ...destinationDefaults(NARAN), location: '', sortOrder: '' })

    expect(destinationChanges(saved, saved)).toEqual({})
    expect(destinationChanges(saved, moved)).toEqual({ latitude: 35, longitude: 73.7, isFeatured: false })
    expect(destinationChanges(saved, cleared)).toEqual({ latitude: null, longitude: null })
  })
})

describe('the attractions (spec M3-03 AC-10)', () => {
  it('asks for the name and a short description', () => {
    const result = attractionSchema.safeParse({ name: ' ', description: '', imageUrl: '' })
    const messages = result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]))

    expect(messages).toEqual({ name: "Enter the attraction's name", description: 'Enter a short description' })
  })

  it('sends the whole list in order, kept rows with their id and no empty photo', () => {
    expect(
      attractionsBody([
        { ...NARAN.attractions[1]! },
        { name: 'Kiwai waterfall', description: 'A roadside waterfall.', imageUrl: '' },
      ]),
    ).toEqual({
      attractions: [
        { id: NARAN.attractions[1]!.id, name: 'Babusar Top', description: 'The pass at 4,173 m.' },
        { name: 'Kiwai waterfall', description: 'A roadside waterfall.' },
      ],
    })
  })
})
