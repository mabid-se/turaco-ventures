import { phoneOf } from '@/lib/contact-details'
import { addCalendarDays, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { personsLabel } from '@/lib/leads'
import { NOT_SURE, OWN_DATES, type QuickQuoteValues } from '@/lib/quick-quote'
import type { QuoteRequestBody } from '@/lib/quote-form'
import { findHotel, findTrip, findVehicle, type QuoteDeparture, type QuoteOptions } from '@/lib/quote-page'

/*
  What the quick quote sends and says back (spec M4-07 AC-6, AC-7): the request body, the "sent" summary and message,
  and the duplicate wording. Everything repeats what the guest chose; nothing is calculated or made up (Q1 A, Q3).
*/

export type QuickQuoteContext = { options: QuoteOptions; departures: readonly QuoteDeparture[] }

const departureOf = (values: QuickQuoteValues, departures: readonly QuoteDeparture[]) => {
  if (values.need !== 'trip' || !values.departure || values.departure === OWN_DATES) return null
  return departures.find((departure) => departure.id === values.departure) ?? null
}

/** The start date: the departure's, else the date the guest gave, else none (a trip's date is optional, Q3). */
const startOf = (values: QuickQuoteValues, departures: readonly QuoteDeparture[]) =>
  departureOf(values, departures)?.startDate ?? values.date

const chosen = (value: string) => value !== '' && value !== NOT_SURE

/** The request body (AC-6): a "not sure" choice sends no item; days, rooms and vehicle counts are left out (Q1 A). */
export function toQuickQuoteRequest(values: QuickQuoteValues, { options, departures }: QuickQuoteContext) {
  const start = startOf(values, departures)
  const visitor = {
    adults: Number(values.adults),
    children: Number(values.childCount),
    name: values.name,
    ...phoneOf(values),
    city: values.city,
    preferredContact: values.preferredContact,
    turnstileToken: values.turnstileToken,
    website: values.website,
    ...(values.email && { email: values.email }),
    ...(values.notes && { notes: values.notes }),
  }
  if (values.need === 'hotel') {
    const hotel = chosen(values.hotel) ? findHotel(options, values.hotel) : null
    return {
      requestType: 'hotel',
      ...(hotel && { destinationId: hotel.destination.id, hotels: [{ hotelId: hotel.id }] }),
      travelStartDate: values.date,
      travelEndDate: addCalendarDays(values.date, Number(values.days)) ?? values.date,
      ...visitor,
    } satisfies QuoteRequestBody
  }
  if (values.need === 'transport') {
    const vehicle = chosen(values.vehicle) ? findVehicle(options, values.vehicle) : null
    return {
      requestType: 'transport',
      ...(vehicle && { vehicles: [{ vehicleId: vehicle.id }] }),
      travelStartDate: values.date,
      days: Number(values.days),
      ...visitor,
    } satisfies QuoteRequestBody
  }
  const trip = chosen(values.trip) ? findTrip(options, values.trip) : null
  const departure = departureOf(values, departures)
  return {
    requestType: 'trip',
    ...(trip && { tripId: trip.id }),
    ...(departure && { departureId: departure.id }),
    ...(start && { travelStartDate: start }),
    ...visitor,
  } satisfies QuoteRequestBody
}

const NOT_SURE_NAMES = {
  trip: 'My own trip, or not sure yet',
  hotel: 'A hotel, not sure which',
  transport: 'Transport, not sure which vehicle',
}

/** The chosen item's name, or what "not sure" means for the request. */
function itemName(values: QuickQuoteValues, options: QuoteOptions) {
  const name = {
    trip: findTrip(options, values.trip)?.title,
    hotel: findHotel(options, values.hotel)?.name,
    transport: findVehicle(options, values.vehicle)?.name,
  }[values.need]
  return name ?? NOT_SURE_NAMES[values.need]
}

/** ", 4 nights" or ", 5 days" for a hotel or transport. */
function lengthOf(values: QuickQuoteValues) {
  if (values.need === 'trip') return ''
  const count = Number(values.days)
  const unit = values.need === 'hotel' ? 'night' : 'day'
  return `, ${count} ${unit}${count === 1 ? '' : 's'}`
}

const phoneLine = (values: QuickQuoteValues) => {
  const { countryCode, phoneNumber } = phoneOf(values)
  return `${countryCode} ${phoneNumber}`
}

/** "Thank you" summary (AC-6): only what the guest chose. */
export function quickQuoteSummary(values: QuickQuoteValues, { options, departures }: QuickQuoteContext) {
  const departure = departureOf(values, departures)
  const when = departure
    ? { term: 'Departure', detail: formatCalendarDate(departure.startDate) }
    : {
        term: 'When',
        detail: values.date ? `Around ${formatCalendarDate(values.date)}${lengthOf(values)}` : 'Not decided yet',
      }
  return [
    { term: 'For', detail: itemName(values, options) },
    when,
    { term: 'People', detail: personsLabel(Number(values.adults), Number(values.childCount)) },
    { term: 'Contact', detail: `${values.preferredContact === 'call' ? 'Call' : 'WhatsApp'}, ${phoneLine(values)}` },
  ]
}

/** How the reply comes (AC-6, UI states). */
export const sentMessage = (values: QuickQuoteValues) => {
  const how = values.preferredContact === 'call' ? 'call you at' : 'contact you on WhatsApp at'
  return `One of our team will ${how} ${phoneLine(values)}, usually within a day, to ask a few questions and send your quote in PKR. No payment now.`
}

const SUBJECTS = {
  trip: ['this trip', 'a trip'],
  hotel: ['this hotel', 'a hotel'],
  transport: ['this vehicle', 'transport'],
} as const

/** What the guest already asked (AC-7), from what they chose; never details of the earlier request. */
export function duplicateMessage(values: QuickQuoteValues, { departures }: QuickQuoteContext) {
  const item = { trip: values.trip, hotel: values.hotel, transport: values.vehicle }[values.need]
  const subject = SUBJECTS[values.need][chosen(item) ? 0 : 1]
  const start = startOf(values, departures)
  const when = start ? ` for ${formatCalendarDate(start)}${lengthOf(values)}` : ''
  return `You have already asked about ${subject}${when} from this phone number. We will contact you, so there is no need to send it again.`
}
