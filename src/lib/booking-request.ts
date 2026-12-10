import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { HOTELS_PAGE_LINK, TRANSPORT_PAGE_LINK, tripDetailLink, TRIPS_PAGE_LINK } from '@/lib/constants'
import { formatCalendarDate, formatCalendarRange } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'

export type BookingRequestBody = components['schemas']['CreateBookingRequestDto']
export type BookingKind = 'trip' | 'hotel' | 'vehicle'

/** The thing a customer asks to book (spec M5-05 AC-2): its id for the API, and its name and line as on its card. */
export type BookingItem = { kind: BookingKind; id: string; name: string; line: string }

/** The date labels per kind (spec M5-05 UI states). */
export const DATE_LABELS: Record<BookingKind, { start: string; end: string }> = {
  trip: { start: 'Departure date', end: 'Return date (optional)' },
  hotel: { start: 'Check-in', end: 'Check-out (optional)' },
  vehicle: { start: 'From', end: 'To (optional)' },
}

/** "December 24th to 28th, 2026", or the start alone without an end (spec M5-05 AC-6, M5-06 AC-2). */
export const requestDates = (request: { travelStartDate: string; travelEndDate: string | null }) => {
  if (!request.travelEndDate) return formatCalendarDate(request.travelStartDate)
  return formatCalendarRange(request.travelStartDate, request.travelEndDate)
}

/** Where a requested item lives on the site: its trip page, or the hotels or transport list (no page of their own). */
export const publicItemLink = (kind: BookingKind, slug: string | null) => {
  if (kind === 'hotel') return HOTELS_PAGE_LINK
  if (kind === 'vehicle') return TRANSPORT_PAGE_LINK
  return slug ? tripDetailLink(slug) : TRIPS_PAGE_LINK
}

/** The staff list's chips with their API names (spec M5-06 AC-3). */
export const BOOKING_REQUEST_CHIPS = {
  status: ['pending', 'confirmed', 'cancelled'],
  kind: ['trip', 'hotel', 'vehicle'],
} as const

/** A request's kind in the customer's words (spec M5-05 AC-6). */
export const BOOKING_KIND_NAMES: Record<BookingKind, string> = { trip: 'Trip', hotel: 'Hotel', vehicle: 'Vehicle' }

/**
 * The booking dialog's rules (spec M5-05 AC-3): a start today or later on the Pakistan calendar (`today`), an optional
 * end not before it, 1 to 50 people and a note up to 1,000 characters. Dates are `YYYY-MM-DD`, so text order is date
 * order.
 */
export const bookingRequestSchema = (today: string) =>
  z
    .object({
      travelStartDate: z
        .string()
        .min(1, 'Choose a start date')
        .refine((date) => !date || date >= today, 'Choose today or a later date'),
      travelEndDate: z.string(),
      people: z
        .number({ error: 'Enter 1 to 50 people' })
        .int('Enter 1 to 50 people')
        .min(1, 'Enter 1 to 50 people')
        .max(50, 'Enter 1 to 50 people'),
      notes: z.string().max(1000, 'Keep the note to 1,000 characters'),
    })
    .refine((values) => !values.travelEndDate || values.travelEndDate >= values.travelStartDate, {
      path: ['travelEndDate'],
      message: 'Choose the start date or later',
    })

export type BookingRequestValues = z.infer<ReturnType<typeof bookingRequestSchema>>

const ID_FIELD = { trip: 'tripId', hotel: 'hotelId', vehicle: 'vehicleId' } as const

/** The API body (spec M5-05 AC-4): the item's id under its kind, without an empty end date or note. */
export function toBookingRequestBody(
  item: Pick<BookingItem, 'kind' | 'id'>,
  values: BookingRequestValues,
): BookingRequestBody {
  const notes = values.notes.trim()
  return {
    [ID_FIELD[item.kind]]: item.id,
    travelStartDate: values.travelStartDate,
    ...(values.travelEndDate && { travelEndDate: values.travelEndDate }),
    people: values.people,
    ...(notes && { notes }),
  }
}

/** "PKR 9,500 a night", as on the card; nothing when the price is not set. */
const priceText = (price: number | null, per: string) => (price === null ? [] : [`${formatPKR(price)} ${per}`])

/** The dialog's item for a trip page (spec M5-05 AC-2): "3 days · from Islamabad · PKR 16,500 per person". */
export const tripBookingItem = (trip: {
  id: string
  title: string
  duration: string
  startCity: string
  startingPrice: number | null
}): BookingItem => ({
  kind: 'trip',
  id: trip.id,
  name: trip.title,
  line: [trip.duration, `from ${trip.startCity}`, ...priceText(trip.startingPrice, 'per person')].join(' · '),
})

/** A hotel card's item: "Naran · PKR 9,500 a night". */
export const hotelBookingItem = (hotel: {
  id: string
  name: string
  destination: { name: string }
  startingPrice: number | null
}): BookingItem => ({
  kind: 'hotel',
  id: hotel.id,
  name: hotel.name,
  line: [hotel.destination.name, ...priceText(hotel.startingPrice, 'a night')].join(' · '),
})

/** A vehicle card's item: "Up to 12 passengers · PKR 18,000 a day". */
export const vehicleBookingItem = (vehicle: {
  id: string
  name: string
  capacity: number
  startingPrice: number | null
}): BookingItem => ({
  kind: 'vehicle',
  id: vehicle.id,
  name: vehicle.name,
  line: [`Up to ${vehicle.capacity} passengers`, ...priceText(vehicle.startingPrice, 'a day')].join(' · '),
})
