import { describe, expect, it } from 'vitest'

import { naranTrip, tripList } from '@/test/handlers/trips'

import {
  buildTripDescription,
  cardCities,
  countTripCategories,
  dayWeekdays,
  departureSpan,
  formatMeals,
  joinCities,
  matchesTripFilter,
  parseTripFilter,
  sortTrips,
  tripCategoryName,
  type TripFilterState,
} from './trips'

const titles = (trips: { title: string }[]) => trips.map((trip) => trip.title.split(/[,:&]/)[0]!.trim())
const ALL: TripFilterState = { category: null, type: null, sort: 'departure' }

describe('parseTripFilter (spec M1-04 AC-3)', () => {
  it('reads the category, dates and sort from the URL values', () => {
    expect(parseTripFilter({ category: 'families', type: 'scheduled', sort: 'price' }, { priceSort: true })).toEqual({
      category: 'families',
      type: 'scheduled',
      sort: 'price',
    })
    expect(parseTripFilter({ category: null, type: 'flexible', sort: 'popularity' }, { priceSort: true })).toEqual({
      category: null,
      type: 'flexible',
      sort: 'popularity',
    })
  })

  it('treats unknown values, custom and both as the defaults', () => {
    expect(parseTripFilter({ category: 'custom', type: 'both', sort: 'cheap' }, { priceSort: true })).toEqual(ALL)
    expect(parseTripFilter({ category: 'pilgrims', type: null, sort: null }, { priceSort: true })).toEqual(ALL)
  })

  it('falls back to Next departure for the price sort when the API filters', () => {
    expect(parseTripFilter({ sort: 'price' }, { priceSort: false }).sort).toBe('departure')
  })
})

describe('matchesTripFilter (spec M1-04 AC-3)', () => {
  const matching = (filter: Partial<TripFilterState>) =>
    titles(tripList.filter((trip) => matchesTripFilter(trip, { ...ALL, ...filter })))

  it('keeps trips that suit the category', () => {
    expect(matching({ category: 'families' })).toEqual(['Naran', 'Neelum Valley', 'Swat', 'Hunza'])
  })

  it('shows a both trip under fixed and flexible dates', () => {
    expect(matching({ type: 'scheduled' })).toEqual(['Naran', 'Neelum Valley', 'Swat'])
    expect(matching({ type: 'flexible' })).toEqual(['Swat', 'Hunza', 'Skardu'])
  })

  it('combines the category and the dates', () => {
    expect(matching({ category: 'visitors_from_abroad', type: 'flexible' })).toEqual(['Skardu'])
    expect(matching({})).toHaveLength(5)
  })
})

describe('countTripCategories (spec M1-04 AC-3)', () => {
  it('counts a trip under each of its categories, with 0 for an empty one', () => {
    expect(countTripCategories(tripList)).toEqual({
      students: 1,
      families: 4,
      honeymoon: 1,
      friends_and_solo: 1,
      corporate: 1,
      visitors_from_abroad: 2,
    })
    expect(countTripCategories([]).families).toBe(0)
  })
})

describe('sortTrips (spec M1-04 AC-3, Decision Q2)', () => {
  it('Next departure: the earliest first, undated trips last in the API order', () => {
    expect(titles(sortTrips(tripList, 'departure'))).toEqual(['Naran', 'Swat', 'Neelum Valley', 'Hunza', 'Skardu'])
  })

  it('Price: low to high, ties in the API order, Price on request last', () => {
    expect(titles(sortTrips(tripList, 'price'))).toEqual(['Swat', 'Naran', 'Neelum Valley', 'Hunza', 'Skardu'])
  })

  it('Popularity keeps the API order and never changes the list it was given', () => {
    const copy = [...tripList]
    expect(titles(sortTrips(tripList, 'popularity'))).toEqual(['Naran', 'Neelum Valley', 'Swat', 'Hunza', 'Skardu'])
    sortTrips(tripList, 'price')
    expect(tripList).toEqual(copy)
  })
})

describe('tripCategoryName and formatMeals (spec M1-04 AC-2, AC-6)', () => {
  it('names a category', () => {
    expect(tripCategoryName('friends_and_solo')).toBe('Friends and solo')
    expect(tripCategoryName('custom')).toBe('Custom trip')
  })

  it('reads one, two and three meals as one phrase', () => {
    expect(formatMeals(['dinner'])).toBe('Dinner')
    expect(formatMeals(['breakfast', 'dinner'])).toBe('Breakfast and dinner')
    expect(formatMeals(['breakfast', 'lunch', 'dinner'])).toBe('Breakfast, lunch and dinner')
    expect(formatMeals([])).toBeNull()
  })
})

describe('departureSpan (spec M1-04 AC-7, Decision Day 0)', () => {
  it('runs from the night of Day 0 to the last day', () => {
    expect(departureSpan('2026-10-29', 3, true)).toEqual({
      endDate: '2026-11-01',
      weekdays: 'Thursday night to Sunday',
    })
  })

  it('runs over the trip days without a Day 0', () => {
    expect(departureSpan('2026-10-30', 3, false)).toEqual({ endDate: '2026-11-01', weekdays: 'Friday to Sunday' })
  })

  it('shows one date and one weekday for a one-day trip', () => {
    expect(departureSpan('2026-10-31', 1, false)).toEqual({ endDate: null, weekdays: 'Saturday' })
  })
})

describe('dayWeekdays (spec M1-04 AC-6, Decision Q4)', () => {
  const days = (numbers: number[]) => numbers.map((dayNumber) => ({ dayNumber }))
  const leaving = (...dates: string[]) => dates.map((startDate) => ({ startDate }))

  it('follows the owner pattern for 1, 2, 3 and 5-day trips', () => {
    expect(dayWeekdays(days([1]), leaving('2026-10-31'))).toEqual({ 1: 'Saturday' })
    expect(dayWeekdays(days([0, 1, 2]), leaving('2026-10-30'))).toEqual({
      0: 'Friday night',
      1: 'Saturday',
      2: 'Sunday',
    })
    expect(dayWeekdays(days([0, 1, 2, 3]), leaving('2026-10-29', '2026-11-05'))).toEqual({
      0: 'Thursday night',
      1: 'Friday',
      2: 'Saturday',
      3: 'Sunday',
    })
    expect(dayWeekdays(days([0, 1, 2, 3, 4, 5]), leaving('2026-10-30'))?.[5]).toBe('Wednesday')
  })

  it('shows no weekdays without departures or when they start on different weekdays', () => {
    expect(dayWeekdays(days([1, 2]), [])).toBeNull()
    expect(dayWeekdays(days([1, 2]), leaving('2026-10-29', '2026-10-30'))).toBeNull()
  })
})

describe('buildTripDescription (spec M1-04 AC-9, M1-07 AC-11)', () => {
  it('builds the trip description with the schedule and the price', () => {
    expect(buildTripDescription({ ...naranTrip, scheduleLabel: 'Every Thursday' })).toBe(
      '3-day Naran, Kaghan & Babusar Top tour from Lahore, every Thursday. From PKR 16,500 per person. Day-by-day plan, inclusions and next departures.',
    )
  })

  it('builds the trip description without the schedule and the price when the trip has none', () => {
    expect(buildTripDescription({ ...naranTrip, scheduleLabel: null, startingPrice: null })).toBe(
      '3-day Naran, Kaghan & Babusar Top tour from Lahore. Day-by-day plan, inclusions and next departures.',
    )
  })

  it('does not add a second tour and keeps the description at 160 characters', () => {
    const description = buildTripDescription({
      ...naranTrip,
      title: 'Skardu, Shigar, Khaplu, Deosai Plains, Basho Valley and Manthokha Waterfall Family Tour',
      scheduleLabel: 'Every second Friday night',
    })

    expect(description).toMatch(/^3-day Skardu, Shigar, .* Family Tour from Lahore, every second Friday night\./)
    expect(description.length).toBeLessThanOrEqual(160)
  })
})

describe('joinCities and cardCities (spec M1-08 AC-3, AC-5, Q1 A)', () => {
  it('joins the departure cities for the trip page', () => {
    expect(joinCities(['Lahore'])).toBe('Lahore')
    expect(joinCities(['Lahore', 'Islamabad'])).toBe('Lahore or Islamabad')
    expect(joinCities(['Lahore', 'Islamabad', 'Karachi'])).toBe('Lahore, Islamabad or Karachi')
    expect(joinCities([])).toBe('')
  })

  it('shows the first city and how many more on a card', () => {
    expect(cardCities(['Lahore'])).toBe('Lahore')
    expect(cardCities(['Lahore', 'Islamabad'])).toBe('Lahore +1')
    expect(cardCities(['Lahore', 'Islamabad', 'Karachi'])).toBe('Lahore +2')
    expect(cardCities([])).toBe('')
  })
})
