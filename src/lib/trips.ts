import type { z } from 'zod'

import { CUSTOM_TRIP_ITEM, TRIP_CATEGORY_ITEMS, type TripCategory } from '@/lib/constants'
import { addCalendarDays, formatCalendarWeekday } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { clampDescription, compareNullsLast } from '@/lib/utils'
import type { schemas } from '@/types/schemas'

/** Display helpers for the trips list and trip page (spec M1-04). Nothing here is saved. */

type ListTrip = z.infer<typeof schemas.PublicTripListItemDto>
type TripDetail = z.infer<typeof schemas.PublicTripDetailDto>
type Meal = TripDetail['itineraryDays'][number]['meals'][number]

/** The six categories a listed trip can have; "custom" is for leads only (M1 milestone note). */
export type ListCategory = Exclude<TripCategory, 'custom'>
export type TripDates = 'scheduled' | 'flexible'
/** `departure` is the default (Decision Q2); `popularity` is the API's (staff) order. */
export type TripSort = 'departure' | 'price' | 'popularity'
export type TripFilterState = { category: ListCategory | null; type: TripDates | null; sort: TripSort }

const LIST_CATEGORIES = TRIP_CATEGORY_ITEMS.map((item) => item.value) as ListCategory[]

const oneOf = <Value extends string>(value: string | null | undefined, values: readonly Value[]): Value | null =>
  values.find((candidate) => candidate === value) ?? null

/**
 * The trips filter from the URL (spec M1-04 AC-3); unknown values are the defaults. When the API filters (100 trips or
 * more) it cannot sort by price, so `sort=price` falls back to Next departure (Decision Q1).
 */
export function parseTripFilter(
  values: { category?: string | null; type?: string | null; sort?: string | null },
  { priceSort }: { priceSort: boolean },
): TripFilterState {
  const sorts: TripSort[] = priceSort ? ['price', 'popularity'] : ['popularity']
  return {
    category: oneOf(values.category, LIST_CATEGORIES),
    type: oneOf(values.type, ['scheduled', 'flexible'] as const),
    sort: oneOf(values.sort, sorts) ?? 'departure',
  }
}

/** A `both` trip shows under fixed and flexible dates, as the API filters (API M1-08 AC-3). */
export function matchesTripFilter(trip: Pick<ListTrip, 'categories' | 'type'>, filter: TripFilterState): boolean {
  if (filter.category && !trip.categories.includes(filter.category)) return false
  if (filter.type && trip.type !== filter.type && trip.type !== 'both') return false
  return true
}

/** The chip counts from the whole list (M0-16: counted on the web); a trip counts under each of its categories. */
export function countTripCategories(trips: readonly Pick<ListTrip, 'categories'>[]): Record<ListCategory, number> {
  const counts = Object.fromEntries(LIST_CATEGORIES.map((category) => [category, 0])) as Record<ListCategory, number>
  for (const trip of trips) {
    for (const category of trip.categories) if (category !== 'custom') counts[category] += 1
  }
  return counts
}

/**
 * The list order (Decision Q2): Next departure (earliest first, the rest in the API's order, as the API's
 * `sort=next_departure`), Price: low to high ("Price on request" last) or Popularity (the API's order).
 */
export function sortTrips<Trip extends Pick<ListTrip, 'nextDeparture' | 'startingPrice'>>(
  trips: readonly Trip[],
  sort: TripSort,
): Trip[] {
  if (sort === 'popularity') return [...trips]
  const value = (trip: Trip) => (sort === 'price' ? trip.startingPrice : (trip.nextDeparture?.startDate ?? null))
  return [...trips].sort((a, b) => compareNullsLast(value(a), value(b)))
}

export function tripCategoryName(value: TripCategory): string {
  return TRIP_CATEGORY_ITEMS.find((item) => item.value === value)?.name ?? CUSTOM_TRIP_ITEM.name
}

/** "Breakfast", "Breakfast and dinner", "Breakfast, lunch and dinner"; null without meals (spec M1-04 AC-6). */
export function formatMeals(meals: readonly Meal[]): string | null {
  if (meals.length === 0) return null
  const words = meals.join(', ').replace(/, ([a-z]+)$/, ' and $1')
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`
}

/**
 * A departure's last day and weekdays (Decision Day 0): the date is the day the bus leaves. With a Day 0 (the overnight
 * drive, not counted in `durationDays`) the trip ends `durationDays` later, otherwise `durationDays - 1` later.
 */
export function departureSpan(
  startDate: string,
  durationDays: number,
  hasDayZero: boolean,
): { endDate: string | null; weekdays: string } {
  const length = hasDayZero ? durationDays : durationDays - 1
  const start = `${formatCalendarWeekday(startDate)}${hasDayZero ? ' night' : ''}`
  const endDate = length > 0 ? addCalendarDays(startDate, length) : null
  if (!endDate) return { endDate: null, weekdays: start }
  return { endDate, weekdays: `${start} to ${formatCalendarWeekday(endDate)}` }
}

/**
 * The weekday of each itinerary day by its number (Decision Q4), from the first departure: Day 0 is the night the bus
 * leaves. Null without departures or when they start on different weekdays, so no day shows a wrong weekday.
 */
export function dayWeekdays(
  days: readonly { dayNumber: number }[],
  departures: readonly { startDate: string }[],
): Record<number, string> | null {
  const first = departures[0]
  if (!first) return null
  const weekday = formatCalendarWeekday(first.startDate)
  if (departures.some((item) => formatCalendarWeekday(item.startDate) !== weekday)) return null
  const firstDay = days.some((item) => item.dayNumber === 0) ? 0 : 1
  return Object.fromEntries(
    days.map(({ dayNumber }) => {
      const date = addCalendarDays(first.startDate, dayNumber - firstDay) ?? first.startDate
      return [dayNumber, `${formatCalendarWeekday(date)}${dayNumber === 0 ? ' night' : ''}`]
    }),
  )
}

/** The trip title with " Tour" (or " tour") added, unless it already says tour or trip (spec M1-07 AC-11). */
export function tourName(title: string, word: 'Tour' | 'tour'): string {
  return /\b(tour|trip)s?\b/i.test(title) ? title : `${title} ${word}`
}

/**
 * The trip page's meta description (spec M1-04 AC-9, M1-07 AC-11): "3-day Naran tour from Lahore, every Thursday.
 * From PKR 16,500 per person. Day-by-day plan, ...", without the schedule or price when the trip has none.
 */
export function buildTripDescription(
  trip: Pick<TripDetail, 'title' | 'durationDays' | 'departureCities' | 'scheduleLabel' | 'startingPrice'>,
): string {
  const schedule = trip.scheduleLabel && `, ${trip.scheduleLabel.charAt(0).toLowerCase()}${trip.scheduleLabel.slice(1)}`
  const price = trip.startingPrice === null ? '' : ` From ${formatPKR(trip.startingPrice)} per person.`
  return clampDescription(
    `${trip.durationDays}-day ${tourName(trip.title, 'tour')} from ${trip.departureCities[0]}${schedule || ''}.${price} Day-by-day plan, inclusions and next departures.`,
  )
}

/** A trip page's departure cities (spec M1-08 AC-5): "Lahore", "Lahore or Islamabad", "Lahore, Islamabad or Karachi". */
export function joinCities(cities: readonly string[]): string {
  if (cities.length < 2) return cities[0] ?? ''
  return `${cities.slice(0, -1).join(', ')} or ${cities.at(-1)}`
}

/** A trip card's departure cities (spec M1-08 AC-3, Q1 A): the first city and how many more, "Lahore +1". */
export function cardCities(cities: readonly string[]): string {
  if (cities.length < 2) return cities[0] ?? ''
  return `${cities[0]} +${cities.length - 1}`
}
