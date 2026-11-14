import type { NativeOption, NativeOptionGroup } from '@/app/_components/shared/form/NativeSelectField'
import type { components } from '@/lib/api/generated/schema'
import {
  CUSTOM_TRIP_ITEM,
  OTHER_CITY,
  PHONE_COUNTRY_CODES,
  PICKUP_CITIES,
  ROOM_TYPE_ANY,
  TRIP_CATEGORY_ITEMS,
  vehicleTypeName,
} from '@/lib/constants'
import { formatCalendarDate, formatCalendarWeekday } from '@/lib/format/formatCalendarDate'

/*
  The quote form's lists, defaults and link prefill (spec M1-06 AC-2 to AC-5). The rules are in quote-page-rules.ts and
  the request body and messages in quote-page-request.ts.
*/

type Schemas = components['schemas']
export type QuoteDestination = Schemas['PublicDestinationListItemDto']
export type QuoteTrip = Schemas['PublicTripListItemDto']
export type QuoteHotel = Schemas['PublicHotelListItemDto']
export type QuoteVehicle = Schemas['PublicVehicleListItemDto']
export type QuoteDeparture = Schemas['PublicTripDepartureDto']

/** The lists the form offers; a list that could not be loaded is null (AC-3, AC-5). */
export type QuoteOptions = {
  destinations: QuoteDestination[] | null
  trips: QuoteTrip[] | null
  hotels: QuoteHotel[] | null
  vehicles: QuoteVehicle[] | null
}

export type QuoteNeed = 'trip' | 'hotel' | 'transport'
export const QUOTE_NEEDS: QuoteNeed[] = ['trip', 'hotel', 'transport']

/** "Somewhere else, or not sure yet" (Decision Q2) and "Other dates (private trip)" (AC-4). */
export const SOMEWHERE_ELSE = 'other'
export const PRIVATE_DATES = 'private'

/** Every field of the form, as react-hook-form keeps them (strings, as the inputs give them). */
export const quotePageDefaults = (turnstileToken: string) => ({
  need: 'trip' as QuoteNeed,
  ...{ destination: '', destinationText: '', trip: '', departure: '', tripStart: '', undecided: false, tripDays: '' },
  ...{ category: '', startCity: PICKUP_CITIES[0]!.value, tripOtherCity: '', addHotel: '', addVehicle: '' },
  ...{ hotel: '', roomTypeId: ROOM_TYPE_ANY, rooms: '1', checkIn: '', checkOut: '' },
  ...{ vehicle: '', vehicles: '1', pickup: PICKUP_CITIES[0]!.value, otherCity: '', startDate: '', days: '3' },
  ...{ adults: '2', childCount: '0' },
  ...{ name: '', country: PHONE_COUNTRY_CODES[0]?.value ?? 'pk', otherCode: '', phoneNumber: '' },
  ...{ preferredContact: 'whatsapp' as 'whatsapp' | 'call', email: '', city: '', notes: '', website: '' },
  turnstileToken,
})

export type QuotePageInput = ReturnType<typeof quotePageDefaults>

const bySlug = <Item extends { slug: string }>(items: readonly Item[] | null, slug: string) =>
  items?.find((item) => item.slug === slug) ?? null

export const findTrip = (options: QuoteOptions, slug: string) => bySlug(options.trips, slug)
export const findDestination = (options: QuoteOptions, slug: string) => bySlug(options.destinations, slug)
export const findHotel = (options: QuoteOptions, id: string) => options.hotels?.find((hotel) => hotel.id === id) ?? null
export const findVehicle = (options: QuoteOptions, id: string) =>
  options.vehicles?.find((vehicle) => vehicle.id === id) ?? null

export const tripLabel = (trip: QuoteTrip) =>
  `${trip.title} (${trip.durationDays} ${trip.durationDays === 1 ? 'day' : 'days'})`

export const destinationOptions = (destinations: readonly QuoteDestination[] | null): NativeOption[] => [
  { value: '', label: 'Choose a destination' },
  ...(destinations ?? []).map((destination) => ({ value: destination.slug, label: destination.name })),
  { value: SOMEWHERE_ELSE, label: 'Somewhere else, or not sure yet' },
]

export const tripOptions = (trips: readonly QuoteTrip[] | null): NativeOption[] => [
  { value: '', label: 'No specific trip' },
  ...(trips ?? []).map((trip) => ({ value: trip.slug, label: tripLabel(trip) })),
]

export const categoryOptions: NativeOption[] = [
  { value: '', label: 'Choose one' },
  ...[...TRIP_CATEGORY_ITEMS, CUSTOM_TRIP_ITEM].map((item) => ({ value: item.value, label: item.name })),
]

/** The trip add-on: "Let us choose", then every hotel grouped by its destination's name, in list order. */
export function addOnHotelOptions(hotels: readonly QuoteHotel[] | null): (NativeOption | NativeOptionGroup)[] {
  const groups = new Map<string, NativeOption[]>()
  for (const hotel of hotels ?? []) {
    const group = groups.get(hotel.destination.name) ?? []
    groups.set(hotel.destination.name, [...group, { value: hotel.id, label: hotel.name }])
  }
  return [{ value: '', label: 'Let us choose' }, ...[...groups].map(([label, options]) => ({ label, options }))]
}

/** A hotel request: "Let us choose a hotel", then the hotels of the chosen destination (Decision Q1). */
export const hotelOptions = (hotels: readonly QuoteHotel[] | null, destination: string): NativeOption[] => [
  { value: '', label: 'Let us choose a hotel' },
  ...(hotels ?? [])
    .filter((hotel) => hotel.destination.slug === destination)
    .map((hotel) => ({ value: hotel.id, label: hotel.name })),
]

export const vehicleLabel = (vehicle: QuoteVehicle) =>
  `${vehicle.name} (${vehicleTypeName(vehicle.type)}, up to ${vehicle.capacity})`

export const vehicleOptions = (vehicles: readonly QuoteVehicle[] | null, first: string): NativeOption[] => [
  { value: '', label: first },
  ...(vehicles ?? []).map((vehicle) => ({ value: vehicle.id, label: vehicleLabel(vehicle) })),
]

/** The listed city, or "Other city" with the name typed (Decision Q5). */
const cityValues = (city: string) =>
  PICKUP_CITIES.some((item) => item.value === city && city !== OTHER_CITY)
    ? { startCity: city, tripOtherCity: '' }
    : { startCity: OTHER_CITY, tripOtherCity: city }

/** What choosing a trip fills in (AC-3): its first destination when listed, its days and its start city. */
export function tripChoice(trip: QuoteTrip, destinations: readonly QuoteDestination[] | null) {
  const destination = bySlug(destinations, trip.primaryDestination?.slug ?? '')
  return {
    ...(destination && { destination: destination.slug }),
    tripDays: String(trip.durationDays),
    ...cityValues(trip.startCity),
  }
}

const isOpen = (departure: QuoteDeparture) =>
  departure.status === 'scheduled' && departure.seatsTaken < departure.seatsTotal

/** "Departure date" (AC-4, Decision Q3): scheduled departures with free seats, then "Other dates (private trip)". */
export const departureOptions = (departures: readonly QuoteDeparture[]): NativeOption[] => [
  { value: '', label: 'Choose a date' },
  ...departures.filter(isOpen).map((departure) => ({
    value: departure.id,
    label: `${formatCalendarDate(departure.startDate)} (${formatCalendarWeekday(departure.startDate)})`,
  })),
  { value: PRIVATE_DATES, label: 'Other dates (private trip)' },
]

/** The open departure on a date, or null (gone, full, cancelled or wrong). */
export const matchDeparture = (departures: readonly QuoteDeparture[], date: string) =>
  departures.find((departure) => isOpen(departure) && departure.startDate === date)?.id ?? null

/** The note for a link date with no open departure, which the form keeps as the start date (AC-4); else null. */
export function keptDateNote(date: string | null, departures: readonly QuoteDeparture[], today: string) {
  if (!date || date < today || matchDeparture(departures, date)) return null
  return `We could not find a departure on ${formatCalendarDate(date)}. We kept it as your start date and will confirm the dates with you.`
}

const CATEGORIES = new Set(categoryOptions.map((option) => option.value).filter(Boolean))
const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * The form's first values from the link (AC-2): what matches nothing is ignored. A departure date waits for the trip's
 * departures (`departureDate`), which load in the browser.
 */
export function readQuotePrefill(params: URLSearchParams, options: QuoteOptions) {
  const values: Partial<QuotePageInput> = {}
  const read = (key: string) => params.get(key) ?? ''
  const need = QUOTE_NEEDS.find((item) => item === read('need')) ?? 'trip'
  values.need = need
  const trip = findTrip(options, read('trip'))
  if (trip) Object.assign(values, { trip: trip.slug }, tripChoice(trip, options.destinations))
  const destination = findDestination(options, read('destination'))
  if (destination) values.destination = destination.slug
  if (CATEGORIES.has(read('category'))) values.category = read('category')
  const hotel = findHotel(options, read('hotel'))
  if (hotel && need === 'hotel') {
    values.hotel = hotel.id
    values.destination ??= findDestination(options, hotel.destination.slug)?.slug
  }
  if (hotel && need === 'trip') values.addHotel = hotel.id
  const vehicle = findVehicle(options, read('vehicle'))
  if (vehicle && need === 'transport') values.vehicle = vehicle.id
  if (vehicle && need === 'trip') values.addVehicle = vehicle.id
  const departureDate = trip && CALENDAR_DATE.test(read('departure')) ? read('departure') : null
  return { values, departureDate }
}
