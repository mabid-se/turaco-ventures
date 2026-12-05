import { describe, expect, it } from 'vitest'

import { parseContentList } from '@/lib/content-list'
import { KARIM_HOTEL } from '@/test/handlers/admin-hotels'

import {
  HOTEL_CHIPS,
  hotelCountLine,
  hotelDetailsLine,
  hotelGlanceLine,
  hotelHeaderLine,
  hotelReadyChecks,
  lowestRate,
  rateLine,
  rateSavedLine,
  rateValidity,
  roomsSummary,
  roomTypeLine,
  starsText,
  websitePrice,
} from './hotels'

const [deluxe, family, twin] = KARIM_HOTEL.roomTypes as [
  (typeof KARIM_HOTEL.roomTypes)[number],
  (typeof KARIM_HOTEL.roomTypes)[number],
  (typeof KARIM_HOTEL.roomTypes)[number],
]
const [always, summer] = deluxe.rates as [(typeof deluxe.rates)[number], (typeof deluxe.rates)[number]]

describe('the hotels list (spec M3-04 AC-1, AC-2)', () => {
  it('counts hotels and writes the stars', () => {
    expect(hotelCountLine(9)).toBe('9 hotels')
    expect(hotelCountLine(1)).toBe('1 hotel')
    expect(starsText(null)).toBe('No rating')
    expect(starsText(1)).toBe('1 star')
    expect(starsText(4)).toBe('4 stars')
  })

  it('keeps destination ids and the four statuses from the URL, and drops anything else', () => {
    const state = parseContentList(
      new URLSearchParams(
        `destinationId=${KARIM_HOTEL.destination.id}&destinationId=mars&status=price_hidden&status=x`,
      ),
      HOTEL_CHIPS,
    )

    expect(state.chips.destinationId.values).toEqual([KARIM_HOTEL.destination.id])
    expect(state.chips.status.values).toEqual(['price_hidden'])
  })
})

describe('room types and rates (spec M3-04 AC-6, AC-8)', () => {
  it('takes the lowest price of every rate, or null with no rate', () => {
    expect(lowestRate(KARIM_HOTEL)).toBe(9500)
    expect(lowestRate({ ...KARIM_HOTEL, roomTypes: [twin] })).toBeNull()
  })

  it('writes a room type row as design C shows it', () => {
    expect(roomTypeLine(deluxe)).toBe('Up to 2 guests · from PKR 9,500 a night · 2 rates')
    expect(roomTypeLine(family)).toBe('Up to 4 guests · from PKR 14,500 a night · 1 rate')
    expect(roomTypeLine(twin)).toBe('Up to 2 guests · no rate yet')
  })

  it('writes when a rate is valid, its season and, when asked, its cost', () => {
    expect(rateValidity(always)).toBe('Always')
    expect(rateValidity(summer)).toBe('June 1st, 2026 to August 31st, 2026')
    expect(rateLine(always, true)).toBe('Always · cost PKR 7,000')
    expect(rateLine(summer, false)).toBe('June 1st, 2026 to August 31st, 2026 · Summer peak')
  })

  it('writes the "Rate saved" line', () => {
    expect(rateSavedLine('Deluxe double', summer)).toBe(
      'Deluxe double: PKR 13,000 a night from June 1st, 2026 to August 31st, 2026.',
    )
    expect(rateSavedLine('Deluxe double', always)).toBe('Deluxe double: PKR 9,500 a night, always.')
  })
})

describe('the hotel page lines (spec M3-04 AC-10)', () => {
  it('writes the header, Details, glance and rooms lines', () => {
    expect(hotelHeaderLine(KARIM_HOTEL)).toBe('Skardu · 3 stars · vendor TVN-001')
    expect(hotelHeaderLine({ ...KARIM_HOTEL, starRating: null, vendor: null })).toBe('Skardu · No rating')
    expect(hotelDetailsLine(KARIM_HOTEL)).toBe('Skardu · 3 stars · vendor TVN-001 · Published')
    expect(hotelGlanceLine(KARIM_HOTEL)).toBe('Published · from PKR 9,500 a night · 3 room types')
    expect(roomsSummary(KARIM_HOTEL)).toBe('3 room types · 3 rates · from PKR 9,500 a night')
    expect(roomsSummary({ ...KARIM_HOTEL, roomTypes: [] })).toBe('No room types yet')
  })

  it('shows the website price, or "Ask for price" when hidden or without a rate', () => {
    expect(websitePrice(KARIM_HOTEL)).toBe('From PKR 9,500 a night')
    expect(websitePrice({ ...KARIM_HOTEL, isPricePublic: false })).toBe('Ask for price')
    expect(websitePrice({ ...KARIM_HOTEL, roomTypes: [twin] })).toBe('Ask for price')
  })

  it('lists what the website still needs, naming the room types without a rate', () => {
    expect(hotelReadyChecks(KARIM_HOTEL)).toEqual([
      { label: 'Address and destination', done: true },
      { label: 'A cover photo', done: true },
      { label: 'Every room type has a rate (Standard twin has none)', done: false },
    ])
    expect(hotelReadyChecks({ ...KARIM_HOTEL, images: [], roomTypes: [deluxe] })).toEqual([
      { label: 'Address and destination', done: true },
      { label: 'A cover photo', done: false },
      { label: 'Every room type has a rate', done: true },
    ])
    expect(hotelReadyChecks({ ...KARIM_HOTEL, roomTypes: [] })[2]).toEqual({
      label: 'A room type with a rate',
      done: false,
    })
  })
})
