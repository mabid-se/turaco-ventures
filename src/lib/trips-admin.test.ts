import { describe, expect, it } from 'vitest'

import { parseContentList } from '@/lib/content-list'
import { NARAN_DAYS, NARAN_INCLUSIONS, NARAN_TRIP, tripRow } from '@/test/handlers/admin-trips'

import {
  dayCountWarning,
  dayFactsLine,
  dayHeading,
  departureEndLine,
  departurePrice,
  departuresLine,
  departureWhen,
  departuresByDate,
  inclusionsLine,
  itineraryLine,
  noDaysLine,
  seatsTakenText,
  tripContentLine,
  departureCitiesLine,
  nextDepartureText,
  TRIP_CATEGORY_LABELS,
  TRIP_CHIPS,
  tripCardLine,
  tripCountLine,
  tripDetailsLine,
  tripFactsLine,
  tripGlanceLine,
  tripHeaderLine,
  tripReadyChecks,
  tripTypeAndDays,
  tripWebsitePrice,
  upcomingDeparture,
} from './trips-admin'

const TODAY = '2026-12-05'

describe('the trips list (spec M3-06 AC-1, AC-2)', () => {
  it('counts trips and names the type and days', () => {
    expect(tripCountLine(6)).toBe('6 trips')
    expect(tripCountLine(1)).toBe('1 trip')
    expect(tripTypeAndDays(NARAN_TRIP)).toBe('Both · 3 days')
    expect(tripTypeAndDays({ type: 'flexible', durationDays: 1 })).toBe('Flexible · 1 day')
  })

  it('shows the next departure from the API, "None (flexible)" or "None yet"', () => {
    expect(nextDepartureText(tripRow({ id: 'a', title: 'A', nextDepartureDate: '2027-05-06' }))).toBe('May 6th, 2027')
    expect(nextDepartureText(tripRow({ id: 'b', title: 'B', type: 'flexible' }))).toBe('None (flexible)')
    expect(nextDepartureText(tripRow({ id: 'c', title: 'C', type: 'both' }))).toBe('None yet')
  })

  it('offers the six categories, not "Custom trip", with the site names', () => {
    expect(TRIP_CHIPS.category).toEqual([
      'students',
      'families',
      'honeymoon',
      'friends_and_solo',
      'corporate',
      'visitors_from_abroad',
    ])
    expect(TRIP_CATEGORY_LABELS.corporate).toBe('Corporate teams')
  })

  it('keeps the known categories, types and statuses from the URL, and drops anything else', () => {
    const state = parseContentList(
      new URLSearchParams('category=custom&category=families&type=both&typeMode=exclude&status=featured&status=sold'),
      TRIP_CHIPS,
    )

    expect(state.chips.category).toEqual({ values: ['families'], mode: 'include' })
    expect(state.chips.type).toEqual({ values: ['both'], mode: 'exclude' })
    expect(state.chips.status).toEqual({ values: ['featured'], mode: 'include' })
  })
})

describe('the trip page lines (spec M3-06 AC-7, AC-8)', () => {
  it('finds the earliest upcoming scheduled departure, skipping past and cancelled ones', () => {
    expect(upcomingDeparture(NARAN_TRIP, TODAY)?.id).toBe('d-next')
    expect(upcomingDeparture(NARAN_TRIP, '2027-05-07')?.id).toBe('d-later')
    expect(upcomingDeparture(NARAN_TRIP, '2027-05-14')).toBeNull()
  })

  it('writes the header, glance, Details and facts lines', () => {
    expect(tripHeaderLine(NARAN_TRIP)).toBe('3 days · Every Thursday from Islamabad')
    expect(tripHeaderLine({ ...NARAN_TRIP, scheduleLabel: null })).toBe('3 days · from Islamabad')
    expect(tripGlanceLine(NARAN_TRIP, TODAY)).toBe('Published · 3 days · from PKR 16,500 · next May 6th, 2027')
    expect(tripGlanceLine({ ...NARAN_TRIP, isPublished: false, departures: [] }, TODAY)).toBe(
      'Draft · 3 days · from PKR 16,500',
    )
    expect(tripDetailsLine(NARAN_TRIP)).toBe('3 days · Both · PKR 16,500 · Published')
    expect(tripFactsLine(NARAN_TRIP)).toBe('3 days · Both · from Islamabad, Lahore')
  })

  it('shows the price per person, or "Price on request" when the price is hidden (AC-8)', () => {
    expect(tripWebsitePrice(NARAN_TRIP)).toBe('From PKR 16,500 per person')
    expect(tripWebsitePrice({ ...NARAN_TRIP, isPricePublic: false })).toBe('Price on request')
  })

  it('names the main city and the card lines', () => {
    expect(departureCitiesLine(NARAN_TRIP.departureCities)).toBe('Islamabad (main), Lahore')
    expect(departureCitiesLine([])).toBe('None yet')
    expect(tripCardLine(NARAN_TRIP)).toBe('Every Thursday · May–Sep · Private groups of 10 or more on any date')
    expect(tripCardLine({ ...NARAN_TRIP, scheduleLabel: null, bestSeason: null, cardNote: null })).toBe('Nothing yet')
  })

  it('lists what the website still needs, the itinerary and an upcoming departure included (M3-07)', () => {
    expect(tripReadyChecks(NARAN_TRIP, TODAY)).toEqual([
      { label: 'Description and highlights', done: true },
      { label: 'Itinerary matches the 3 days', done: true },
      { label: 'A cover photo', done: true },
      { label: 'An upcoming departure', done: true },
      { label: 'Captions on every photo (2 of 3)', done: false },
    ])
    expect(tripReadyChecks({ ...NARAN_TRIP, highlights: [], images: [], days: [] }, '2027-06-01')).toEqual([
      { label: 'Description and highlights', done: false },
      { label: 'Itinerary matches the 3 days', done: false },
      { label: 'A cover photo', done: false },
      { label: 'An upcoming departure', done: false },
    ])
    expect(tripReadyChecks({ ...NARAN_TRIP, type: 'flexible', images: [] }, '2027-06-01')).toEqual([
      { label: 'Description and highlights', done: true },
      { label: 'Itinerary matches the 3 days', done: true },
      { label: 'A cover photo', done: false },
    ])
  })
})

describe('the itinerary and inclusions lines (spec M3-07 AC-1, AC-4 to AC-6, AC-11)', () => {
  const [first, second, third] = NARAN_DAYS

  it('counts the days against the trip, Day 0 included', () => {
    expect(itineraryLine(NARAN_TRIP)).toBe('3 of 3 days')
    expect(itineraryLine({ ...NARAN_TRIP, days: [] })).toBe('No days yet')
    expect(itineraryLine({ ...NARAN_TRIP, startsNightBefore: true })).toBe('3 of 4 days, from Day 0')
    expect(noDaysLine(NARAN_TRIP)).toBe('No days yet. Add 3 days, one for each day of the trip.')
    expect(noDaysLine({ durationDays: 1, startsNightBefore: false })).toBe('No days yet. Add 1 day for the trip.')
  })

  it('heads each day and lists its meals, night and travel time', () => {
    expect(dayHeading(1, 'Islamabad to Naran')).toBe('Day 1 · Islamabad to Naran')
    expect(dayFactsLine(first!)).toBe('Dinner · night in Naran · about 9 hours')
    expect(dayFactsLine(second!)).toBe('Breakfast and dinner · night in Naran · about 6 hours')
    expect(dayFactsLine(third!)).toBe('Breakfast · about 9 hours')
    expect(dayFactsLine({ meals: [], overnightPlace: null, travelTime: null })).toBeNull()
  })

  it('warns when the day count differs from the trip, and not for an empty itinerary', () => {
    expect(dayCountWarning(3, 3, false)).toBeNull()
    expect(dayCountWarning(0, 3, false)).toBeNull()
    expect(dayCountWarning(4, 3, false)).toBe(
      'This trip has 3 days; the itinerary has 4. Remove a day, or change the duration in Details, then save.',
    )
    expect(dayCountWarning(2, 3, false)).toBe(
      'This trip has 3 days; the itinerary has 2. Add a day, or change the duration in Details, then save.',
    )
    expect(dayCountWarning(3, 3, true)).toBe(
      'This trip has 3 days and Day 0; the itinerary has 3. Add a day, or change the duration in Details, then save.',
    )
    expect(dayCountWarning(4, 3, true)).toBeNull()
  })

  it('counts the included and not included lines, and both lists with the days for At a glance', () => {
    expect(inclusionsLine(NARAN_INCLUSIONS)).toBe('5 included · 4 not included')
    expect(inclusionsLine([])).toBe('No lines yet')
    expect(tripContentLine(NARAN_TRIP)).toBe('3 of 3 days · 5 included · 4 not included')
  })
})

describe('the departure lines (spec M3-07 AC-7, AC-8)', () => {
  const [, , next, later] = NARAN_TRIP.departures

  it('orders the departures by date and writes each row', () => {
    const shuffled = { ...NARAN_TRIP, departures: [...NARAN_TRIP.departures].reverse() }
    expect(departuresByDate(shuffled).map((item) => item.id)).toEqual(['d-past', 'd-cancelled', 'd-next', 'd-later'])
    expect(departureWhen(next!.startDate, NARAN_TRIP)).toBe('May 6th, 2027 · Thursday to Saturday')
    expect(departureWhen(next!.startDate, { ...NARAN_TRIP, startsNightBefore: true })).toBe(
      'May 6th, 2027 · Thursday night to Sunday',
    )
    expect(seatsTakenText(next!)).toBe('23 of 25 taken')
    expect(departurePrice(next!, NARAN_TRIP.basePrice)).toEqual({ price: 'PKR 16,500', note: '(base)' })
    expect(departurePrice(later!, NARAN_TRIP.basePrice)).toEqual({ price: 'PKR 18,000', note: 'Own price' })
  })

  it('says when a departure ends', () => {
    expect(departureEndLine('2027-05-13', NARAN_TRIP)).toBe('Ends May 15th, 2027 (3 days, Thursday to Saturday).')
    expect(departureEndLine('2027-05-13', { ...NARAN_TRIP, durationDays: 1 })).toBe(
      'Ends May 13th, 2027 (1 day, Thursday).',
    )
  })

  it('sums the departures up for the card', () => {
    expect(departuresLine(NARAN_TRIP, TODAY)).toBe('4 dates · next May 6th, 2027')
    expect(departuresLine({ ...NARAN_TRIP, departures: [] }, TODAY)).toBe('No dates yet')
    expect(departuresLine({ ...NARAN_TRIP, type: 'flexible', departures: [] }, TODAY)).toBe('Flexible: no fixed dates')
  })
})
