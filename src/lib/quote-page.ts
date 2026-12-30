import type { ComboGroup, ComboOption } from '@/app/_components/shared/form/ComboboxField'
import type { components } from '@/lib/api/generated/schema'
import { CUSTOM_TRIP_ITEM, OTHER_CITY, PICKUP_CITIES, TRIP_CATEGORY_ITEMS, vehicleTypeName } from '@/lib/constants'
import { formatCalendarDate, formatCalendarWeekday } from '@/lib/format/formatCalendarDate'

/*
  The quote lists and lookups (spec M1-06 AC-3 to AC-5), now used by the staff lead form (spec M4-02). The website's
  quick quote has its own lists in quick-quote.ts (spec M4-07).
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

const bySlug = <Item extends { slug: string }>(items: readonly Item[] | null, slug: string) =>
  items?.find((item) => item.slug === slug) ?? null

export const findTrip = (options: QuoteOptions, slug: string) => bySlug(options.trips, slug)
export const findDestination = (options: QuoteOptions, slug: string) => bySlug(options.destinations, slug)
export const findHotel = (options: QuoteOptions, id: string) => options.hotels?.find((hotel) => hotel.id === id) ?? null
export const findVehicle = (options: QuoteOptions, id: string) =>
  options.vehicles?.find((vehicle) => vehicle.id === id) ?? null

export const tripLabel = (trip: Pick<QuoteTrip, 'title' | 'durationDays'>) =>
  `${trip.title} (${trip.durationDays} ${trip.durationDays === 1 ? 'day' : 'days'})`

export const destinationOptions = (destinations: readonly QuoteDestination[] | null): ComboOption[] => [
  { value: '', label: 'Choose a destination' },
  ...(destinations ?? []).map((destination) => ({ value: destination.slug, label: destination.name })),
  { value: SOMEWHERE_ELSE, label: 'Somewhere else, or not sure yet' },
]

export const tripOptions = (trips: readonly QuoteTrip[] | null): ComboOption[] => [
  { value: '', label: 'No specific trip' },
  ...(trips ?? []).map((trip) => ({ value: trip.slug, label: tripLabel(trip) })),
]

export const categoryOptions: ComboOption[] = [
  { value: '', label: 'Choose one' },
  ...[...TRIP_CATEGORY_ITEMS, CUSTOM_TRIP_ITEM].map((item) => ({ value: item.value, label: item.name })),
]

/** The trip add-on: "Let us choose", then every hotel grouped by its destination's name, in list order. */
export function addOnHotelOptions(hotels: readonly QuoteHotel[] | null): (ComboOption | ComboGroup)[] {
  const groups = new Map<string, ComboOption[]>()
  for (const hotel of hotels ?? []) {
    const group = groups.get(hotel.destination.name) ?? []
    groups.set(hotel.destination.name, [...group, { value: hotel.id, label: hotel.name }])
  }
  return [{ value: '', label: 'Let us choose' }, ...[...groups].map(([label, options]) => ({ label, options }))]
}

/** A hotel request: "Let us choose a hotel", then the hotels of the chosen destination (Decision Q1). */
export const hotelOptions = (hotels: readonly QuoteHotel[] | null, destination: string): ComboOption[] => [
  { value: '', label: 'Let us choose a hotel' },
  ...(hotels ?? [])
    .filter((hotel) => hotel.destination.slug === destination)
    .map((hotel) => ({ value: hotel.id, label: hotel.name })),
]

export const vehicleLabel = (vehicle: QuoteVehicle) =>
  `${vehicle.name} (${vehicleTypeName(vehicle.type)}, up to ${vehicle.capacity})`

export const vehicleOptions = (vehicles: readonly QuoteVehicle[] | null, first: string): ComboOption[] => [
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
    ...cityValues(trip.departureCities[0] ?? ''),
  }
}

const isOpen = (departure: QuoteDeparture) =>
  departure.status === 'scheduled' && departure.seatsTaken < departure.seatsTotal

/** "Departure date" (AC-4, Decision Q3): scheduled departures with free seats, then "Other dates (private trip)". */
export const departureOptions = (departures: readonly QuoteDeparture[]): ComboOption[] => [
  { value: '', label: 'Choose a date' },
  ...departures.filter(isOpen).map((departure) => ({
    value: departure.id,
    label: `${formatCalendarDate(departure.startDate)} (${formatCalendarWeekday(departure.startDate)})`,
  })),
  { value: PRIVATE_DATES, label: 'Other dates (private trip)' },
]
