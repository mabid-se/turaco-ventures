import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  countLabel,
  describeSeason,
  formatCoordinates,
  formatDuration,
  greetingAt,
  initialsOf,
  isActiveLink,
  isAllowedImageUrl,
  isMaintenanceOn,
  isOverlayRoute,
  matchesDestination,
  parseDestinationSort,
  type SeasonMonth,
  sortDestinations,
  splitParagraphs,
  summarizeTrips,
  summarizeTripsByDestination,
  type SummaryTrip,
  peopleLabel,
  tripBadge,
  tripCountdown,
  toSearchParams,
  type TripSummary,
} from './utils'

describe('isActiveLink', () => {
  it('marks the section for exact and nested paths and nothing on the home page', () => {
    expect(isActiveLink('/trips', '/trips')).toBe(true)
    expect(isActiveLink('/trips/naran-kaghan', '/trips')).toBe(true)
    expect(isActiveLink('/', '/trips')).toBe(false)
  })

  it('does not match a section that only shares a prefix', () => {
    expect(isActiveLink('/tripsearch', '/trips')).toBe(false)
    expect(isActiveLink('/hotels-near-me', '/hotels')).toBe(false)
  })
})

// Spec M1-01 AC-4: the hero card's duration (display text only; nights are days minus one).
describe('formatDuration', () => {
  it('shows days and nights, and a one-day trip as 1 day', () => {
    expect(formatDuration(3)).toBe('3 days, 2 nights')
    expect(formatDuration(2)).toBe('2 days, 1 night')
    expect(formatDuration(1)).toBe('1 day')
  })
})

// Spec M1-01 Decision 2: only photos from IMAGE_HOSTS reach next/image.
describe('isAllowedImageUrl', () => {
  it('accepts https photos on a listed host only', () => {
    expect(isAllowedImageUrl('https://turacoventures.vercel.app/images/web/trip-naran.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://cdn.example.com/naran.jpg')).toBe(false)
    expect(isAllowedImageUrl('http://turacoventures.vercel.app/images/web/trip-naran.jpg')).toBe(false)
  })

  it('accepts photos on the dev and live storage buckets only (spec M3-01 AC-11, Q5)', () => {
    expect(isAllowedImageUrl('https://pub-6be738485f634509820c25513f8d5e60.r2.dev/trip/2026/a.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://pub-d0647a8ee64a474ca573dd4de38d4eaa.r2.dev/trip/2026/a.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://pub-00000000000000000000000000000000.r2.dev/trip/2026/a.jpg')).toBe(false)
  })

  it('rejects null and values that are not URLs', () => {
    expect(isAllowedImageUrl(null)).toBe(false)
    expect(isAllowedImageUrl('not a url')).toBe(false)
  })
})

// Spec M1-03 AC-7: the "Best time to go" sentence and the hero's best months, from the twelve API month states.
describe('describeSeason', () => {
  const STATES: Record<string, SeasonMonth> = { b: 'best', p: 'possible', c: 'closed' }
  const months = (spec: string): SeasonMonth[] => [...spec].map((letter) => STATES[letter] ?? 'closed')

  it('reads ranges, single months and a closed range over the new year', () => {
    expect(describeSeason(months('cccpbbbbbpcc'))).toEqual({
      bestMonths: 'May to September',
      sentence:
        'Best from May to September. Possible in April and October. Most hotels are closed from November to March.',
    })
  })

  it('reads a best range that runs over the new year', () => {
    expect(describeSeason(months('bbpccccccppb'))?.sentence).toBe(
      'Best from December to February. Possible in March and October to November. Most hotels are closed from April to September.',
    )
  })

  it('leaves out a state with no months', () => {
    expect(describeSeason(months('ppbbbbbbbbpp'))).toEqual({
      bestMonths: 'March to October',
      sentence: 'Best from March to October. Possible from November to February.',
    })
  })

  it('reads three groups with commas', () => {
    expect(describeSeason(months('bcbcbccccccc'))?.sentence).toBe(
      'Best in January, March and May. Most hotels are closed in February, April and June to December.',
    )
  })

  it('says all year when every month has the same state', () => {
    expect(describeSeason(months('bbbbbbbbbbbb'))).toEqual({ bestMonths: 'all year', sentence: 'Best all year.' })
  })

  it('has no best months when none is best', () => {
    expect(describeSeason(months('ppppppcccccc'))?.bestMonths).toBeNull()
  })

  it('returns null unless there are exactly twelve months', () => {
    expect(describeSeason([])).toBeNull()
    expect(describeSeason(months('bbbbbb'))).toBeNull()
  })
})

// Spec M1-03 AC-7: the map card's coordinates.
describe('formatCoordinates', () => {
  it('formats coordinates with N, S, E and W and two decimals', () => {
    expect(formatCoordinates(34.9097, 73.6508)).toBe('34.91° N, 73.65° E')
    expect(formatCoordinates(-33.8688, -70.6693)).toBe('33.87° S, 70.67° W')
  })
})

// Spec M1-03 AC-6: descriptions are plain text; blank lines separate paragraphs (M1 note).
describe('splitParagraphs', () => {
  it('splits at blank lines and drops empty paragraphs', () => {
    expect(splitParagraphs('First line.\nSame paragraph.\n\n  Second.  \n \n\nThird.\n')).toEqual([
      'First line.\nSame paragraph.',
      'Second.',
      'Third.',
    ])
    expect(splitParagraphs('   ')).toEqual([])
  })
})

describe('countLabel', () => {
  it('uses the singular for one', () => {
    expect(countLabel(1, 'trip')).toBe('1 trip')
    expect(countLabel(3, 'trip')).toBe('3 trips')
    expect(countLabel(0, 'partner')).toBe('0 partners')
  })
})

// Spec M1-03 AC-1 and AC-10: overlay header on the list and on every destination page.
describe('isOverlayRoute', () => {
  it('matches the overlay routes and the destination and trip pages only', () => {
    expect(isOverlayRoute('/')).toBe(true)
    expect(isOverlayRoute('/about')).toBe(true)
    expect(isOverlayRoute('/destinations')).toBe(true)
    expect(isOverlayRoute('/destinations/naran-kaghan-valley')).toBe(true)
    expect(isOverlayRoute('/destinations-old')).toBe(false)
    expect(isOverlayRoute('/trips')).toBe(true)
    expect(isOverlayRoute('/trips/naran-kaghan-babusar')).toBe(true)
    expect(isOverlayRoute('/status')).toBe(false)
  })

  it('puts the header over the navy account band on every account page (spec M5-01 AC-1)', () => {
    expect(isOverlayRoute('/account')).toBe(true)
    expect(isOverlayRoute('/account/profile')).toBe(true)
    expect(isOverlayRoute('/accounts')).toBe(false)
  })

  it('uses the overlay header on /request-quote (spec M1-06 AC-1)', () => {
    expect(isOverlayRoute('/request-quote')).toBe(true)
  })
})

// Spec M1-03 AC-3: the search matches the name, the summary and the region name.
describe('matchesDestination', () => {
  const hunza = { name: 'Hunza Valley', summary: 'Baltit Fort and Attabad Lake.', region: 'gilgit_baltistan' as const }

  it('ignores case and outer spaces and matches name, summary and region name', () => {
    expect(matchesDestination(hunza, '  HUNZA ')).toBe(true)
    expect(matchesDestination(hunza, 'attabad')).toBe(true)
    expect(matchesDestination(hunza, 'gilgit-baltistan')).toBe(true)
    expect(matchesDestination(hunza, '')).toBe(true)
    expect(matchesDestination(hunza, 'swat')).toBe(false)
  })
})

const trip = (
  slug: string | null,
  scheduleLabel: string | null,
  startingPrice: number | null,
  startDate: string | null,
): SummaryTrip => ({
  scheduleLabel,
  startingPrice,
  nextDeparture: startDate ? { startDate, price: startingPrice } : null,
  primaryDestination: slug ? { name: slug, slug, region: 'khyber_pakhtunkhwa' } : null,
})

// Spec M1-03 Decision 4: badge, lowest price and earliest departure come from the trips (display only).
describe('summarizeTrips', () => {
  it('takes the first schedule, the lowest price and the earliest departure', () => {
    expect(
      summarizeTrips([
        trip('naran', null, 38000, '2026-12-10'),
        trip('naran', 'Every Thursday', 16500, '2026-11-19'),
        trip('naran', 'Every Friday', null, null),
      ]),
    ).toEqual({ scheduleLabel: 'Every Thursday', lowestPrice: 16500, nextDeparture: '2026-11-19' })
  })

  it('has empty values without trips', () => {
    expect(summarizeTrips([])).toEqual({ scheduleLabel: null, lowestPrice: null, nextDeparture: null })
  })

  it('groups the trips by their first destination and skips trips without one', () => {
    const summaries = summarizeTripsByDestination([
      trip('naran', 'Every Thursday', 16500, '2026-11-19'),
      trip('swat', null, 22000, null),
      trip(null, 'Every Monday', 1000, '2026-11-14'),
    ])
    expect(Object.keys(summaries)).toEqual(['naran', 'swat'])
    expect(summaries.swat).toEqual({ scheduleLabel: null, lowestPrice: 22000, nextDeparture: null })
  })
})

// Spec M1-03 AC-3 and Decision 3: Popularity (the API's order), Price and Next departure.
describe('sortDestinations', () => {
  const list = ['hunza', 'naran', 'swat', 'neelum'].map((slug) => ({ slug }))
  const summaries: Record<string, TripSummary> = {
    hunza: { scheduleLabel: null, lowestPrice: null, nextDeparture: '2026-12-01' },
    naran: { scheduleLabel: null, lowestPrice: 16500, nextDeparture: '2026-11-19' },
    swat: { scheduleLabel: null, lowestPrice: 12000, nextDeparture: null },
    neelum: { scheduleLabel: null, lowestPrice: 16500, nextDeparture: '2026-11-19' },
  }
  const slugs = (items: { slug: string }[]) => items.map((item) => item.slug)

  it('keeps the API order for Popularity', () => {
    expect(slugs(sortDestinations(list, summaries, 'popularity'))).toEqual(['hunza', 'naran', 'swat', 'neelum'])
  })

  it('sorts by price low to high, unpriced last, ties in the API order', () => {
    expect(slugs(sortDestinations(list, summaries, 'price'))).toEqual(['swat', 'naran', 'neelum', 'hunza'])
  })

  it('sorts by next departure, undated last', () => {
    expect(slugs(sortDestinations(list, summaries, 'departure'))).toEqual(['naran', 'neelum', 'hunza', 'swat'])
  })

  it('falls back to the API order without trip summaries and does not change the input', () => {
    expect(slugs(sortDestinations(list, null, 'price'))).toEqual(['hunza', 'naran', 'swat', 'neelum'])
    expect(slugs(list)).toEqual(['hunza', 'naran', 'swat', 'neelum'])
  })

  it('reads the sort from the URL, unknown values as Popularity', () => {
    expect(parseDestinationSort('price')).toBe('price')
    expect(parseDestinationSort('departure')).toBe('departure')
    expect(parseDestinationSort('cheapest')).toBe('popularity')
    expect(parseDestinationSort(null)).toBe('popularity')
  })
})

describe('greetingAt (spec M2-03 AC-3)', () => {
  it('greets by the hour in Pakistan, whatever the server clock zone', () => {
    // 04:59 UTC is 9:59 AM in Karachi (UTC+5); 07:00 UTC is 12:00 PM; 12:00 UTC is 5:00 PM.
    expect(greetingAt(new Date('2026-11-24T04:59:00Z'))).toBe('Good morning')
    expect(greetingAt(new Date('2026-11-24T07:00:00Z'))).toBe('Good afternoon')
    expect(greetingAt(new Date('2026-11-24T12:00:00Z'))).toBe('Good evening')
    expect(greetingAt(new Date('2026-11-23T19:30:00Z'))).toBe('Good morning')
  })
})

describe('initialsOf (spec M2-01 AC-9, M2-03 AC-5)', () => {
  it('takes the first letters of the first two words', () => {
    expect(initialsOf('Amna Siddiqui')).toBe('AS')
    expect(initialsOf('  bilal  ahmed khan ')).toBe('BA')
    expect(initialsOf('Hina')).toBe('H')
  })
})

describe('toSearchParams (spec M2-05 AC-7, M2-06 AC-4)', () => {
  it('keeps repeated keys and skips empty ones', () => {
    const params = toSearchParams({ role: ['sales', 'admin'], q: 'khan', page: undefined })

    expect(params.getAll('role')).toEqual(['sales', 'admin'])
    expect(params.toString()).toBe('role=sales&role=admin&q=khan')
  })
})

describe('tripCountdown (spec M5-01 AC-5)', () => {
  const today = '2026-12-10'

  it.each([
    ['2026-12-10', 'Today'],
    ['2026-12-11', 'Tomorrow'],
    ['2026-12-18', 'In 8 days'],
  ])('says when a trip starting %s begins', (startDate, label) => {
    expect(tripCountdown(startDate, today)).toBe(label)
  })

  it('has no label for a trip that has started or has no date', () => {
    expect(tripCountdown('2026-12-09', today)).toBeNull()
    expect(tripCountdown(null, today)).toBeNull()
  })
})

describe('peopleLabel (spec M5-01 AC-5)', () => {
  it('says "1 person" and "3 people"', () => {
    expect(peopleLabel(1)).toBe('1 person')
    expect(peopleLabel(3)).toBe('3 people')
  })
})

describe('tripBadge (spec M5-03 AC-2)', () => {
  const today = '2026-12-10'

  it.each([
    ['2026-12-18', '2026-12-20', 'In 8 days'],
    ['2026-12-11', '2026-12-13', 'Tomorrow'],
    ['2026-12-10', '2026-12-12', 'Today'],
    ['2026-12-08', '2026-12-12', 'On the trip now'],
    ['2026-12-08', '2026-12-10', 'On the trip now'],
    ['2026-09-24', '2026-09-28', 'Travelled'],
    ['2026-12-01', null, 'Travelled'],
  ])('a trip from %s to %s is "%s"', (start, end, label) => {
    expect(tripBadge(start, end, today)).toBe(label)
  })

  it('has no badge without a start date', () => {
    expect(tripBadge(null, null, today)).toBeNull()
  })
})

describe('isMaintenanceOn (spec M7-04 AC-6, AC-8)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('is on only for MAINTENANCE_MODE=on, read when called', () => {
    vi.stubEnv('MAINTENANCE_MODE', 'on')
    expect(isMaintenanceOn()).toBe(true)
    vi.stubEnv('MAINTENANCE_MODE', ' ON ')
    expect(isMaintenanceOn()).toBe(true)
  })

  it('is off when the setting is off, unset or anything else', () => {
    for (const value of ['off', '', 'yes', 'true']) {
      vi.stubEnv('MAINTENANCE_MODE', value)
      expect(isMaintenanceOn(), value).toBe(false)
    }
    vi.stubEnv('MAINTENANCE_MODE', undefined)
    expect(isMaintenanceOn()).toBe(false)
  })
})
