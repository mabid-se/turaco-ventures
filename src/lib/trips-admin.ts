import type { components } from '@/lib/api/generated/schema'
import { isCreatedByValue } from '@/lib/content-list'
import { TRIP_CATEGORY_ITEMS } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { departureSpan, formatMeals } from '@/lib/trips'

// The trips panel (spec M3-06): the types, the list's chips and the page's lines, with the texts of the mockups `m3-07`
// and `m3-06`, and the itinerary, inclusions and departures lines (spec M3-07). The forms' rules are in `trip-form.ts`
// and `trip-content.ts`.

export type TripRow = components['schemas']['AdminTripListItemDto']
export type TripDetail = components['schemas']['AdminTripDetailDto']
export type TripType = components['schemas']['TripType']
export type TripDeparture = TripDetail['departures'][number]
export type TripDay = TripDetail['days'][number]
export type TripInclusion = TripDetail['inclusions'][number]
export type DepartureStatus = TripDeparture['status']
/** The six categories a trip can have; "Custom trip" is for leads only (M1 notes). */
export type TripListCategory = Exclude<components['schemas']['TripCategory'], 'custom'>

export const TRIP_CATEGORY_LABELS = Object.fromEntries(
  TRIP_CATEGORY_ITEMS.map((item) => [item.value, item.name]),
) as Record<TripListCategory, string>

export const isListCategory = (category: TripRow['categories'][number]): category is TripListCategory =>
  category !== 'custom'

export const TRIP_TYPE_LABELS: Record<TripType, string> = { scheduled: 'Scheduled', flexible: 'Flexible', both: 'Both' }

/** The trip type's radio lines (mockup `m3-06`). */
export const TRIP_TYPE_LINES: Record<TripType, string> = {
  scheduled: 'Fixed dates that people join.',
  flexible: 'Any date, for a private group. No departures.',
  both: 'Fixed dates, and private groups on other days.',
}

/** The type in the Details read view (mockup `m3-06`). */
export const TRIP_TYPE_MEANINGS: Record<TripType, string> = {
  scheduled: 'Scheduled: fixed dates that people join',
  flexible: 'Flexible: any date, for a private group',
  both: 'Both: fixed dates and private groups',
}

export const TRIP_STATUS_LABELS = { published: 'Published', draft: 'Draft', featured: 'Featured' } as const

/** The list's chips with the API's names: Category, Trip type and Status, each with Include or Exclude (AC-2). */
export const TRIP_CHIPS = {
  category: Object.keys(TRIP_CATEGORY_LABELS),
  type: Object.keys(TRIP_TYPE_LABELS),
  status: Object.keys(TRIP_STATUS_LABELS),
  createdBy: isCreatedByValue,
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const tripCountLine = (total: number) => plural(total, 'trip', 'trips')

const daysText = (days: number) => plural(days, 'day', 'days')

/** "Both · 3 days" under the trip's title in the list. */
export const tripTypeAndDays = (trip: Pick<TripRow, 'type' | 'durationDays'>) =>
  `${TRIP_TYPE_LABELS[trip.type]} · ${daysText(trip.durationDays)}`

/** The list's Next departure (API M3-10): the date, "None (flexible)" for a flexible trip, or "None yet". */
export function nextDepartureText(trip: Pick<TripRow, 'type' | 'nextDepartureDate'>) {
  if (trip.nextDepartureDate) return formatCalendarDate(trip.nextDepartureDate)
  return trip.type === 'flexible' ? 'None (flexible)' : 'None yet'
}

/** The earliest scheduled departure from `today` (a `YYYY-MM-DD` date in Pakistan), full or not (spec M3-06 Data). */
export const upcomingDeparture = (trip: Pick<TripDetail, 'departures'>, today: string): TripDeparture | null =>
  trip.departures
    .filter((departure) => departure.status === 'scheduled' && departure.startDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null

/** "2 seats left", or "Full". */
export function seatsLeftText(departure: TripDeparture) {
  const left = departure.seatsTotal - departure.seatsTaken
  return left > 0 ? `${plural(left, 'seat', 'seats')} left` : 'Full'
}

const statusWord = (trip: Pick<TripDetail, 'isPublished'>) => (trip.isPublished ? 'Published' : 'Draft')
const mainCity = (trip: Pick<TripDetail, 'departureCities'>) => trip.departureCities[0]

/** "3 days · Every Thursday from Islamabad": under the trip's title. */
export function tripHeaderLine(trip: TripDetail) {
  const from = mainCity(trip) && `from ${mainCity(trip)}`
  const when = [trip.scheduleLabel, from].filter(Boolean).join(' ')
  return [daysText(trip.durationDays), when].filter(Boolean).join(' · ')
}

/** "Published · 3 days · from PKR 16,500 · next May 6th, 2027": the closed At a glance card below 1280 px. */
export function tripGlanceLine(trip: TripDetail, today: string) {
  const next = upcomingDeparture(trip, today)
  return [
    statusWord(trip),
    daysText(trip.durationDays),
    `from ${formatPKR(trip.basePrice)}`,
    next && `next ${formatCalendarDate(next.startDate)}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** "3 days · Both · PKR 16,500 · Published": the Details summary. */
export const tripDetailsLine = (trip: TripDetail) =>
  [daysText(trip.durationDays), TRIP_TYPE_LABELS[trip.type], formatPKR(trip.basePrice), statusWord(trip)].join(' · ')

/** "3 days · Both · from Islamabad, Lahore": the Trip fact in At a glance. */
export const tripFactsLine = (trip: TripDetail) =>
  [
    daysText(trip.durationDays),
    TRIP_TYPE_LABELS[trip.type],
    trip.departureCities.length > 0 && `from ${trip.departureCities.join(', ')}`,
  ]
    .filter(Boolean)
    .join(' · ')

/** What the trip card shows: the base price per person, or "Price on request" when it is hidden (AC-8). */
export const tripWebsitePrice = (trip: Pick<TripDetail, 'isPricePublic' | 'basePrice'>) =>
  trip.isPricePublic ? `From ${formatPKR(trip.basePrice)} per person` : 'Price on request'

/** "Islamabad (main), Lahore". */
export function departureCitiesLine(cities: readonly string[]) {
  if (cities.length === 0) return 'None yet'
  return cities.map((city, index) => (index === 0 ? `${city} (main)` : city)).join(', ')
}

/** "Every Thursday · May–Sep · Custom groups of 10 or more": what the card adds, or "Nothing yet". */
export const tripCardLine = (trip: Pick<TripDetail, 'scheduleLabel' | 'bestSeason' | 'cardNote'>) =>
  [trip.scheduleLabel, trip.bestSeason, trip.cardNote].filter(Boolean).join(' · ') || 'Nothing yet'

/** The days the itinerary needs: one a trip day, plus Day 0 when the trip starts the night before (API M3-10). */
export const itineraryLength = (trip: Pick<TripDetail, 'durationDays' | 'startsNightBefore'>) =>
  trip.durationDays + (trip.startsNightBefore ? 1 : 0)

const itineraryMatches = (trip: TripDetail) => trip.days.length === itineraryLength(trip)

/** "Ready for the website" in At a glance (mockup `m3-06`); a flexible trip needs no departure. */
export function tripReadyChecks(trip: TripDetail, today: string) {
  const { images } = trip
  const checks = [
    { label: 'Description and highlights', done: Boolean(trip.description.trim()) && trip.highlights.length > 0 },
    { label: `Itinerary matches the ${daysText(trip.durationDays)}`, done: itineraryMatches(trip) },
    { label: 'A cover photo', done: images.length > 0 },
  ]
  if (trip.type !== 'flexible') {
    checks.push({ label: 'An upcoming departure', done: upcomingDeparture(trip, today) !== null })
  }
  if (images.length === 0) return checks
  const captioned = images.filter((image) => image.caption).length
  return [
    ...checks,
    { label: `Captions on every photo (${captioned} of ${images.length})`, done: captioned === images.length },
  ]
}

/** "3 of 3 days", "3 of 4 days, from Day 0" or "No days yet": the Itinerary summary (spec M3-07 AC-1). */
export function itineraryLine(trip: Pick<TripDetail, 'days' | 'durationDays' | 'startsNightBefore'>) {
  if (trip.days.length === 0) return 'No days yet'
  const line = `${trip.days.length} of ${daysText(itineraryLength(trip))}`
  return trip.startsNightBefore ? `${line}, from Day 0` : line
}

/** The empty itinerary's line (mockup `m3-06`): "No days yet. Add 3 days, one for each day of the trip." */
export function noDaysLine(trip: Pick<TripDetail, 'durationDays' | 'startsNightBefore'>) {
  const days = itineraryLength(trip)
  return `No days yet. ${days === 1 ? 'Add 1 day for the trip.' : `Add ${days} days, one for each day of the trip.`}`
}

/** "Day 1 · Islamabad to Naran". */
export const dayHeading = (dayNumber: number, title: string) => `Day ${dayNumber} · ${title}`

const lowerFirst = (text: string) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`

/** "Breakfast and dinner · night in Naran · about 6 hours", or null when the day sets none of them. */
export const dayFactsLine = (day: Pick<TripDay, 'meals' | 'overnightPlace' | 'travelTime'>) =>
  [
    formatMeals(day.meals),
    day.overnightPlace && `night in ${day.overnightPlace}`,
    day.travelTime && lowerFirst(day.travelTime),
  ]
    .filter(Boolean)
    .join(' · ') || null

/**
 * The itinerary dialog's warning when the day count differs from the trip (spec M3-07 AC-4); none for an empty
 * itinerary, which the API takes.
 */
export function dayCountWarning(count: number, durationDays: number, startsNightBefore: boolean) {
  const needed = durationDays + (startsNightBefore ? 1 : 0)
  if (count === 0 || count === needed) return null
  const trip = `${daysText(durationDays)}${startsNightBefore ? ' and Day 0' : ''}`
  const fix = count > needed ? 'Remove a day' : 'Add a day'
  return `This trip has ${trip}; the itinerary has ${count}. ${fix}, or change the duration in Details, then save.`
}

/** "5 included · 4 not included", or "No lines yet" (spec M3-07 AC-6). */
export function inclusionsLine(inclusions: readonly Pick<TripInclusion, 'kind'>[]) {
  if (inclusions.length === 0) return 'No lines yet'
  const included = inclusions.filter((line) => line.kind === 'included').length
  return `${included} included · ${inclusions.length - included} not included`
}

/** "3 of 3 days · 5 included · 4 not included": the Itinerary and lists fact in At a glance (spec M3-07 AC-11). */
export const tripContentLine = (trip: TripDetail) => `${itineraryLine(trip)} · ${inclusionsLine(trip.inclusions)}`

export const DEPARTURE_STATUS_LABELS: Record<DepartureStatus, string> = {
  scheduled: 'Scheduled',
  cancelled: 'Cancelled',
  completed: 'Completed',
}

/** Every departure, past, cancelled and completed too, by start date (spec M3-07 AC-7). */
export const departuresByDate = (trip: Pick<TripDetail, 'departures'>) =>
  [...trip.departures].sort((a, b) => a.startDate.localeCompare(b.startDate))

type TripLength = Pick<TripDetail, 'durationDays' | 'startsNightBefore'>

/** "May 6th, 2027 · Thursday to Saturday", as the public trip page counts the days (M1-04 Day 0). */
export const departureWhen = (startDate: string, trip: TripLength) =>
  `${formatCalendarDate(startDate)} · ${departureSpan(startDate, trip.durationDays, trip.startsNightBefore).weekdays}`

/** "18 of 20 taken". */
export const seatsTakenText = (departure: Pick<TripDeparture, 'seatsTaken' | 'seatsTotal'>) =>
  `${departure.seatsTaken} of ${departure.seatsTotal} taken`

/** The price per person: the departure's own price, or the trip's base price. */
export const departurePrice = (departure: Pick<TripDeparture, 'priceOverride'>, basePrice: number) =>
  departure.priceOverride === null
    ? { price: formatPKR(basePrice), note: '(base)' }
    : { price: formatPKR(departure.priceOverride), note: 'Own price' }

/** "Ends May 15th, 2027 (3 days, Thursday to Saturday)." under the start date (spec M3-07 AC-8). */
export function departureEndLine(startDate: string, trip: TripLength) {
  const span = departureSpan(startDate, trip.durationDays, trip.startsNightBefore)
  return `Ends ${formatCalendarDate(span.endDate ?? startDate)} (${daysText(trip.durationDays)}, ${span.weekdays}).`
}

/** "4 dates · next May 6th, 2027": the Departures summary. */
export function departuresLine(trip: Pick<TripDetail, 'type' | 'departures'>, today: string) {
  const { length } = trip.departures
  if (length === 0) return trip.type === 'flexible' ? 'Flexible: no fixed dates' : 'No dates yet'
  const next = upcomingDeparture(trip, today)
  return [plural(length, 'date', 'dates'), next && `next ${formatCalendarDate(next.startDate)}`]
    .filter(Boolean)
    .join(' · ')
}
