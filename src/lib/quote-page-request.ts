import { phoneOf } from '@/lib/contact-details'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { cityOf, type QuoteRequestBody, toQuoteRequest } from '@/lib/quote-form'
import {
  findDestination,
  findHotel,
  findTrip,
  findVehicle,
  type QuoteDeparture,
  type QuoteOptions,
  SOMEWHERE_ELSE,
  tripLabel,
} from '@/lib/quote-page'
import { hasDeparture, type QuotePageValues } from '@/lib/quote-page-rules'

/*
  What the quote form sends and says back (spec M1-06 AC-8 to AC-10): the request body, the thank-you summary and the
  duplicate wording. Everything repeats what the visitor chose; nothing is calculated.
*/

export type QuoteContext = { options: QuoteOptions; departures: readonly QuoteDeparture[] }

const NOT_SURE = 'Not sure yet'

/** A listed destination's id, or the visitor's own place ("Not sure yet" when blank; Decision Q2). */
function destinationOf(values: QuotePageValues, options: QuoteOptions) {
  if (values.destination === SOMEWHERE_ELSE) return { destinationText: values.destinationText.trim() || NOT_SURE }
  const destination = findDestination(options, values.destination)
  return destination ? { destinationId: destination.id } : {}
}

/** The destination's name, the typed place or "Not sure yet"; null when none was chosen. */
function destinationName(values: QuotePageValues, options: QuoteOptions) {
  if (values.destination === SOMEWHERE_ELSE) return values.destinationText.trim() || NOT_SURE
  return findDestination(options, values.destination)?.name ?? null
}

const departureOf = (values: QuotePageValues, departures: readonly QuoteDeparture[]) =>
  hasDeparture(values) ? (departures.find((departure) => departure.id === values.departure) ?? null) : null

/** The trip's start: the departure's date, or the chosen start date unless "Not decided yet". */
function tripStartOf(values: QuotePageValues, departures: readonly QuoteDeparture[]) {
  const departure = departureOf(values, departures)
  if (departure) return departure.startDate
  return values.undecided ? '' : values.tripStart
}

/** The request body (AC-8): one per fill; optional fields only when filled. */
export function toPageQuoteRequest(values: QuotePageValues, { options, departures }: QuoteContext): QuoteRequestBody {
  const city = values.city && { city: values.city }
  const hotel = findHotel(options, values.hotel)
  if (values.need === 'hotel' && hotel)
    return { ...toQuoteRequest({ ...values, kind: 'hotel' }, { kind: 'hotel', hotel }), ...city }
  const vehicle = findVehicle(options, values.vehicle)
  if (values.need === 'transport' && vehicle) {
    return { ...toQuoteRequest({ ...values, kind: 'vehicle' }, { kind: 'vehicle', vehicle }), ...city }
  }
  // A hotel or trip body without the hotel fields: toQuoteRequest's visitor part, rebuilt here.
  const visitor = {
    adults: Number(values.adults),
    children: Number(values.childCount),
    name: values.name,
    ...phoneOf(values),
    preferredContact: values.preferredContact,
    turnstileToken: values.turnstileToken,
    website: values.website,
    ...(values.email && { email: values.email }),
    ...city,
    ...(values.notes && { notes: values.notes }),
  }
  if (values.need === 'hotel') {
    // "Let us choose a hotel" (API M1-09): the destination and a top-level room count, no hotels.
    return {
      requestType: 'hotel',
      ...destinationOf(values, options),
      rooms: Number(values.rooms),
      travelStartDate: values.checkIn,
      travelEndDate: values.checkOut,
      ...visitor,
    }
  }
  const trip = findTrip(options, values.trip)
  const departure = departureOf(values, departures)
  const start = tripStartOf(values, departures)
  return {
    requestType: 'trip',
    ...destinationOf(values, options),
    ...(trip && { tripId: trip.id }),
    ...(departure && { departureId: departure.id }),
    ...(start && { travelStartDate: start }),
    days: Number(values.tripDays),
    ...(values.category && { category: values.category as QuoteRequestBody['category'] }),
    startCity: cityOf(values.startCity, values.tripOtherCity),
    ...(values.addHotel && { hotels: [{ hotelId: values.addHotel }] }),
    ...(values.addVehicle && { vehicles: [{ vehicleId: values.addVehicle }] }),
    ...visitor,
  }
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

const phoneLine = (values: QuotePageValues) => {
  const { countryCode, phoneNumber } = phoneOf(values)
  return `${countryCode} ${phoneNumber}`
}

/** "Your request" (AC-9): only what the visitor chose, in the order they chose it. */
export function quoteSummary(values: QuotePageValues, { options, departures }: QuoteContext) {
  const rows: { term: string; detail: string }[] = []
  const add = (term: string, detail: string | null | undefined) => detail && rows.push({ term, detail })
  const destination = destinationName(values, options)
  if (values.need === 'trip') {
    const trip = findTrip(options, values.trip)
    add('Request', 'Trip')
    add('Trip', trip && tripLabel(trip))
    add('Destination', destination)
    const departure = departureOf(values, departures)
    if (departure) add('Departure', formatCalendarDate(departure.startDate))
    else add('Start date', tripStartOf(values, departures) ? formatCalendarDate(values.tripStart) : 'Not decided yet')
    add('Hotel', findHotel(options, values.addHotel)?.name)
    add('Vehicle', findVehicle(options, values.addVehicle)?.name)
    add('Days', values.tripDays)
  } else if (values.need === 'hotel') {
    const hotel = findHotel(options, values.hotel)
    add('Request', 'Hotel')
    if (!hotel) add('Destination', destination)
    add('Hotel', hotel?.name ?? 'Let us choose a hotel')
    add('Check-in', formatCalendarDate(values.checkIn))
    add('Check-out', formatCalendarDate(values.checkOut))
  } else {
    add('Request', 'Transport')
    add('Vehicle', findVehicle(options, values.vehicle)?.name)
    add('Start date', formatCalendarDate(values.startDate))
    add('Days', values.days)
  }
  const adults = plural(Number(values.adults), 'adult', 'adults')
  const children = Number(values.childCount) > 0 ? `, ${plural(Number(values.childCount), 'child', 'children')}` : ''
  add('People', `${adults}${children}`)
  add('Contact', `${values.preferredContact === 'call' ? 'Call' : 'WhatsApp'}, ${phoneLine(values)}`)
  return rows
}

/** How the reply comes (AC-9). */
export const sentMessage = (values: QuotePageValues) =>
  values.preferredContact === 'call'
    ? `We will call you at ${phoneLine(values)} with your quote in PKR. No payment now.`
    : `We will contact you on WhatsApp at ${phoneLine(values)} with your quote in PKR. No payment now.`

/** What the visitor already asked (AC-10), from what they typed; never details of the earlier request. */
function duplicateAbout(values: QuotePageValues, { options, departures }: QuoteContext) {
  if (values.need === 'hotel') {
    if (findHotel(options, values.hotel)) return 'about this hotel for the same check-in date'
    const destination = destinationName(values, options)
    return `about hotels${destination ? ` in ${destination}` : ''} for the same check-in date`
  }
  if (values.need === 'transport') return 'about this vehicle for the same start date'
  const start = tripStartOf(values, departures)
  const on = start ? ` on ${formatCalendarDate(start)}` : ''
  if (findTrip(options, values.trip)) return `for this trip${on}`
  return `about ${destinationName(values, options) ?? 'this trip'}${on}`
}

export const duplicateMessage = (values: QuotePageValues, context: QuoteContext) =>
  `You have already asked ${duplicateAbout(values, context)} from this phone number. We are working on it and will contact you, so there is no need to send it again.`
