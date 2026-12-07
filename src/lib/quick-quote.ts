import { z } from 'zod'

import type { ComboOption } from '@/app/_components/shared/form/ComboboxField'
import { contactDetailsShape, optionalText } from '@/lib/contact-details'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { PHONE_COUNTRIES } from '@/lib/phone-countries'
import { isCount } from '@/lib/quote-form'
import {
  findHotel,
  findTrip,
  findVehicle,
  type QuoteDeparture,
  type QuoteHotel,
  type QuoteNeed,
  QUOTE_NEEDS,
  type QuoteOptions,
  type QuoteTrip,
  type QuoteVehicle,
  tripLabel,
} from '@/lib/quote-page'

/*
  The website quick quote (spec M4-07, mockup m4-07-quick-quote.html): four steps, what each holds, the lists, where it
  opens and its rules. The request body and the messages are in quick-quote-request.ts.
*/

/** "My own trip, or not sure yet" and "Not sure, suggest one" (AC-2); "My own dates" for a trip's departure (AC-3). */
export const NOT_SURE = 'none'
export const OWN_DATES = 'own'

/** Where the quick quote opens (AC-8, AC-9): nothing for the header, or the item of the page or the link. */
export type QuickQuoteOpening = { need?: string; trip?: string; departure?: string; hotel?: string; vehicle?: string }

/** Every field as react-hook-form keeps it; `hasDepartures` is set by the form when the trip has dates to choose. */
export const quickQuoteDefaults = (turnstileToken: string) => ({
  need: 'trip' as QuoteNeed,
  ...{ trip: '', hotel: '', vehicle: '', departure: '', hasDepartures: false, date: '', days: '' },
  ...{ adults: '2', childCount: '0' },
  ...{ name: '', country: PHONE_COUNTRIES[0]?.value ?? 'pk', phoneNumber: '', email: '' },
  ...{ city: '', preferredContact: '' as '' | 'whatsapp' | 'call', notes: '', website: '' },
  turnstileToken,
})

export type QuickQuoteInput = ReturnType<typeof quickQuoteDefaults>
type Field = keyof QuickQuoteInput
export type QuickQuoteStep = 1 | 2 | 3 | 4

/** The fields "Next" checks on each step (AC-5). */
export const STEP_FIELDS: Record<QuickQuoteStep, Field[]> = {
  1: ['need', 'trip', 'hotel', 'vehicle'],
  2: ['departure', 'date', 'days', 'adults', 'childCount'],
  3: ['name', 'country', 'phoneNumber', 'email'],
  4: ['city', 'preferredContact', 'notes', 'website', 'turnstileToken'],
}

export const stepOf = (field: Field): QuickQuoteStep =>
  (([1, 2, 3, 4] as const).find((step) => STEP_FIELDS[step].includes(field)) ?? 4) as QuickQuoteStep

const notSure = (label: string): ComboOption => ({ value: NOT_SURE, label })

export const tripChoices = (trips: readonly QuoteTrip[] | null): ComboOption[] => [
  ...(trips ?? []).map((trip) => ({ value: trip.slug, label: tripLabel(trip) })),
  notSure('My own trip, or not sure yet'),
]

export const hotelChoices = (hotels: readonly QuoteHotel[] | null): ComboOption[] => [
  ...(hotels ?? []).map((hotel) => ({ value: hotel.id, label: hotel.name })),
  notSure('Not sure, suggest one'),
]

export const vehicleChoices = (vehicles: readonly QuoteVehicle[] | null): ComboOption[] => [
  ...(vehicles ?? []).map((vehicle) => ({ value: vehicle.id, label: `${vehicle.name} (up to ${vehicle.capacity})` })),
  notSure('Not sure, suggest one'),
]

const isOpen = (departure: QuoteDeparture) =>
  departure.status === 'scheduled' && departure.seatsTaken < departure.seatsTotal

export const openDepartures = (departures: readonly QuoteDeparture[]) => departures.filter(isOpen)

/** "Departure" (AC-3): the trip's open dates, then "My own dates". */
export const departureChoices = (departures: readonly QuoteDeparture[]): ComboOption[] => [
  ...openDepartures(departures).map((departure) => ({
    value: departure.id,
    label: formatCalendarDate(departure.startDate),
  })),
  { value: OWN_DATES, label: 'My own dates' },
]

/** The open departure on a date, or null. */
export const matchDeparture = (departures: readonly QuoteDeparture[], date: string) =>
  openDepartures(departures).find((departure) => departure.startDate === date)?.id ?? null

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

/** "Around when?" shows for a hotel, transport, or a trip without dates to choose or with "My own dates" (AC-3). */
export const showsDate = (values: Pick<QuickQuoteInput, 'need' | 'hasDepartures' | 'departure'>) =>
  values.need !== 'trip' || !values.hasDepartures || values.departure === OWN_DATES

type Issue = [Field, string]

const ITEM_MISSING: Record<QuoteNeed, Issue> = {
  trip: ['trip', 'Choose a trip, or "My own trip, or not sure yet"'],
  hotel: ['hotel', 'Choose a hotel, or "Not sure, suggest one"'],
  transport: ['vehicle', 'Choose a vehicle, or "Not sure, suggest one"'],
}
const ITEM_FIELD: Record<QuoteNeed, Field> = { trip: 'trip', hotel: 'hotel', transport: 'vehicle' }

function issuesOf(values: QuickQuoteInput, today: string): Issue[] {
  const issues: Issue[] = []
  const add = (isBad: boolean, field: Field, message: string) => isBad && issues.push([field, message])
  const { need } = values
  if (!values[ITEM_FIELD[need]]) issues.push(ITEM_MISSING[need])
  add(need === 'trip' && values.hasDepartures && !values.departure, 'departure', 'Choose a date, or "My own dates"')
  if (showsDate(values)) {
    add(need !== 'trip' && !values.date, 'date', 'Choose a date')
    add(Boolean(values.date) && values.date < today, 'date', 'Choose a date from today on')
  }
  const unit = need === 'hotel' ? 'nights' : 'days'
  add(need !== 'trip' && !isCount(values.days, 1, 365), 'days', `Enter 1 to 365 ${unit}`)
  add(!isCount(values.adults, 1), 'adults', 'At least 1 adult')
  add(!isCount(values.childCount, 0), 'childCount', 'Enter 0 or more children')
  return issues
}

const text = z.string()

/** The whole fill; "Next" checks the open step's fields only (STEP_FIELDS). */
export const quickQuoteSchema = (today: string) =>
  z
    .object({
      need: z.enum(QUOTE_NEEDS),
      ...{ trip: text, hotel: text, vehicle: text, departure: text, hasDepartures: z.boolean(), date: text },
      ...{ days: text, adults: text, childCount: text },
      ...contactDetailsShape,
      city: z.string().trim().min(1, 'Enter your city').max(120, 'Use at most 120 characters'),
      // Nothing is chosen at first (mockup m4-07); the guest must pick one (AC-4).
      preferredContact: z
        .enum(['', 'whatsapp', 'call'])
        .refine((value) => value !== '', 'Choose WhatsApp or call')
        .transform((value) => value as 'whatsapp' | 'call'),
      notes: optionalText(2000, 'Use at most 2,000 characters'),
    })
    .superRefine(
      (values, ctx) => {
        for (const [field, message] of issuesOf(values as QuickQuoteInput, today))
          ctx.addIssue({ code: 'custom', path: [field], message })
      },
      { when: () => true },
    )

export type QuickQuoteValues = z.output<ReturnType<typeof quickQuoteSchema>>

const API_FIELDS: Record<string, Field> = {
  ...{ tripId: 'trip', departureId: 'departure', 'hotels.0.hotelId': 'hotel', destinationId: 'hotel' },
  ...{ 'vehicles.0.vehicleId': 'vehicle', vehicles: 'vehicle', travelEndDate: 'days', days: 'days' },
  ...{ adults: 'adults', children: 'childCount', name: 'name', countryCode: 'phoneNumber', phoneNumber: 'phoneNumber' },
  ...{ email: 'email', city: 'city', preferredContact: 'preferredContact', notes: 'notes' },
  ...{ turnstileToken: 'turnstileToken', website: 'turnstileToken' },
}

/** The form field that shows an API error (AC-7); null for a field the form does not know. */
export function apiFieldTarget(apiField: string, values: Pick<QuickQuoteInput, 'need' | 'departure'>): Field | null {
  if (apiField === 'travelStartDate') {
    const isDeparture = values.need === 'trip' && values.departure !== '' && values.departure !== OWN_DATES
    return isDeparture ? 'departure' : 'date'
  }
  return API_FIELDS[apiField] ?? null
}
