import type { components } from '@/lib/api/generated/schema'
import { TRIP_CATEGORY_ITEMS } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'

// The trips panel (spec M3-06): the types, the list's chips and the page's lines, with the texts of the mockups `m3-07`
// and `m3-06`. The Details form's rules are in `trip-form.ts`.

export type TripRow = components['schemas']['AdminTripListItemDto']
export type TripDetail = components['schemas']['AdminTripDetailDto']
export type TripType = components['schemas']['TripType']
export type TripDeparture = TripDetail['departures'][number]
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

/** "Ready for the website" in At a glance; the itinerary and departure checks come with M3-07. */
export function tripReadyChecks(trip: TripDetail) {
  const { images } = trip
  const checks = [
    { label: 'Description and highlights', done: Boolean(trip.description.trim()) && trip.highlights.length > 0 },
    { label: 'A cover photo', done: images.length > 0 },
  ]
  if (images.length === 0) return checks
  const captioned = images.filter((image) => image.caption).length
  return [
    ...checks,
    { label: `Captions on every photo (${captioned} of ${images.length})`, done: captioned === images.length },
  ]
}
