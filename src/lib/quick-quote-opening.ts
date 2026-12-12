import type { QuickQuoteInput } from '@/lib/quick-quote'
import { findHotel, findTrip, findVehicle, type QuoteNeed, QUOTE_NEEDS, type QuoteOptions } from '@/lib/quote-page'

/*
  Where the website quick quote opens (spec M4-07 AC-8, AC-9): the item of the page or the link. Apart from
  quick-quote.ts, which holds the form's rules, so the dialog on every public page stays light (spec M7-02 AC-6).
*/

/** Where the quick quote opens (AC-8, AC-9): nothing for the header, or the item of the page or the link. */
export type QuickQuoteOpening = { need?: string; trip?: string; departure?: string; hotel?: string; vehicle?: string }

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/

/** The opening from a link's query (AC-9). */
export const readOpening = (params: URLSearchParams): QuickQuoteOpening => {
  const read = (key: string) => params.get(key) ?? undefined
  return {
    need: read('need'),
    trip: read('trip'),
    departure: read('departure'),
    hotel: read('hotel'),
    vehicle: read('vehicle'),
  }
}

const needOf = (opening: QuickQuoteOpening): QuoteNeed => {
  const asked = QUOTE_NEEDS.find((need) => need === opening.need)
  if (asked) return asked
  if (opening.hotel) return 'hotel'
  if (opening.vehicle) return 'transport'
  return 'trip'
}

/**
 * The first values for an opening (AC-8, AC-9): what matches nothing is ignored. A departure date waits for the trip's
 * departures, which load in the browser (`departureDate`).
 */
export function openingValues(opening: QuickQuoteOpening, options: QuoteOptions) {
  const need = needOf(opening)
  const values: Partial<QuickQuoteInput> = { need }
  const trip = need === 'trip' ? findTrip(options, opening.trip ?? '') : null
  if (trip) values.trip = trip.slug
  const hotel = need === 'hotel' ? findHotel(options, opening.hotel ?? '') : null
  if (hotel) values.hotel = hotel.id
  const vehicle = need === 'transport' ? findVehicle(options, opening.vehicle ?? '') : null
  if (vehicle) values.vehicle = vehicle.id
  const departureDate = trip && CALENDAR_DATE.test(opening.departure ?? '') ? opening.departure! : null
  return { values, departureDate }
}

/** The chosen item's name for the dialog's line (AC-8), or null. */
export function openingTitle(opening: QuickQuoteOpening, options: QuoteOptions) {
  const { values } = openingValues(opening, options)
  if (values.trip) return findTrip(options, values.trip)?.title ?? null
  if (values.hotel) return findHotel(options, values.hotel)?.name ?? null
  if (values.vehicle) return findVehicle(options, values.vehicle)?.name ?? null
  return null
}
