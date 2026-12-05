import { describe, expect, it } from 'vitest'

import { parseContentList } from '@/lib/content-list'
import { NARAN_TRIP, tripRow } from '@/test/handlers/admin-trips'

import {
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

  it('lists what the website still needs', () => {
    expect(tripReadyChecks(NARAN_TRIP)).toEqual([
      { label: 'Description and highlights', done: true },
      { label: 'A cover photo', done: true },
      { label: 'Captions on every photo (2 of 3)', done: false },
    ])
    expect(tripReadyChecks({ ...NARAN_TRIP, highlights: [], images: [] })).toEqual([
      { label: 'Description and highlights', done: false },
      { label: 'A cover photo', done: false },
    ])
  })
})
