import { TZDate } from '@date-fns/tz'
import type { z } from 'zod'

import { OVERLAY_HEADER_PREFIXES, OVERLAY_HEADER_ROUTES, REGION_NAMES, type Region } from '@/lib/constants'
import { countCalendarDays } from '@/lib/format/formatCalendarDate'
import { IMAGE_HOSTS } from '@/lib/photos'
import type { schemas } from '@/types/schemas'

export { cn } from 'cn'

/** Runs `run` once the page has loaded, so it never competes with the page itself (spec M7-08 AC-9, M7-12 AC-4). */
export function afterPageLoad(run: () => void) {
  if (document.readyState === 'complete') {
    setTimeout(run, 0)
    return
  }
  window.addEventListener('load', run, { once: true })
}

/**
 * Maintenance mode (spec M7-04 Q1 A): `MAINTENANCE_MODE=on` in Vercel. Read on each request, not validated at boot,
 * so a typo in the setting never stops the site; anything but "on" means off (AC-8).
 */
export const isMaintenanceOn = () => process.env.MAINTENANCE_MODE?.trim().toLowerCase() === 'on'

/** "Good morning" before noon, "Good afternoon" until 5 PM, then "Good evening", in Pakistan time (spec M2-03 AC-3). */
export function greetingAt(now: Date): string {
  const hour = new TZDate(now, 'Asia/Karachi').getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/** The first letters of the first two words of the name ("Amna Siddiqui" is "AS"). */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('')

/** True when `pathname` is the link's section or a page inside it (`/trips/naran` is in `/trips`). */
export function isActiveLink(pathname: string, link: string): boolean {
  if (link === '/') return pathname === '/'
  return pathname === link || pathname.startsWith(`${link}/`)
}

/** "3 days, 2 nights" from the API's day count; a one-day trip is "1 day". Display text only (spec M1-01 AC-4). */
export function formatDuration(days: number): string {
  if (days <= 1) return '1 day'
  const nights = days - 1
  return `${days} days, ${nights} ${nights === 1 ? 'night' : 'nights'}`
}

/** True for an https photo on a host in IMAGE_HOSTS; anything else shows the neutral photo block. */
export function isAllowedImageUrl(url: string | null): url is string {
  if (!url || !URL.canParse(url)) return false
  const { protocol, hostname } = new URL(url)
  return protocol === 'https:' && IMAGE_HOSTS.includes(hostname)
}

/** True on routes whose page starts with a photo band, where the header sits transparent over it (spec M1-03). */
export function isOverlayRoute(path: string): boolean {
  return OVERLAY_HEADER_ROUTES.includes(path) || OVERLAY_HEADER_PREFIXES.some((prefix) => path.startsWith(prefix))
}

/**
 * When a trip starts, from Pakistan's today (spec M5-01 AC-5): "Today", "Tomorrow", "In 8 days"; null once it has
 * started or without a date. Display text only.
 */
export function tripCountdown(startDate: string | null, today: string): string | null {
  if (!startDate) return null
  const days = (countCalendarDays(today, startDate) ?? 0) - 1
  if (days < 0) return null
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

/** "1 person", "3 people" (spec M5-01 AC-5). Display text only. */
/**
 * A booked trip's badge (spec M5-03 AC-2): the countdown before it starts, "On the trip now" until its last day (the
 * start day when there is no end), then "Travelled"; none without a start date.
 */
export function tripBadge(startDate: string | null, endDate: string | null, today: string): string | null {
  if (!startDate) return null
  const countdown = tripCountdown(startDate, today)
  if (countdown) return countdown
  return (endDate ?? startDate) >= today ? 'On the trip now' : 'Travelled'
}

export const peopleLabel = (count: number) => `${count} ${count === 1 ? 'person' : 'people'}`

/** "1 trip", "3 trips", "0 partners". Display text only. */
export function countLabel(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

/** Plain-text descriptions (M1 note): blank lines separate paragraphs. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

/** "34.91° N, 73.65° E" for the map card (spec M1-03 AC-7). */
export function formatCoordinates(latitude: number, longitude: number): string {
  const north = latitude < 0 ? 'S' : 'N'
  const east = longitude < 0 ? 'W' : 'E'
  return `${Math.abs(latitude).toFixed(2)}° ${north}, ${Math.abs(longitude).toFixed(2)}° ${east}`
}

export type SeasonMonth = 'best' | 'possible' | 'closed'
export type SeasonSummary = { bestMonths: string | null; sentence: string }

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const SEASON_LEADS: Record<SeasonMonth, string> = {
  best: 'Best',
  possible: 'Possible',
  closed: 'Most hotels are closed',
}

const joinWords = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

/** The months in one state as runs ("April", "May to September"), a run may cross the new year; "all year" for 12. */
function seasonRuns(months: readonly SeasonMonth[], state: SeasonMonth): string[] | 'all year' {
  if (months.every((month) => month === state)) return 'all year'
  const runs: string[] = []
  months.forEach((month, start) => {
    if (month !== state || months[(start + 11) % 12] === state) return
    let end = start
    while (months[(end + 1) % 12] === state) end = (end + 1) % 12
    runs.push(end === start ? `${MONTH_NAMES[start]}` : `${MONTH_NAMES[start]} to ${MONTH_NAMES[end]}`)
  })
  return runs
}

function seasonPhrase(runs: string[] | 'all year'): string {
  if (runs === 'all year') return runs
  if (runs.length === 1 && runs[0]?.includes(' to ')) return `from ${runs[0]}`
  return `in ${joinWords(runs)}`
}

/**
 * The "Best time to go" sentence and the hero's best months from the API's twelve month states (spec M1-03 AC-5,
 * AC-7), for example "Best from May to September. Possible in April and October.". Null unless there are twelve.
 */
export function describeSeason(months: readonly SeasonMonth[]): SeasonSummary | null {
  if (months.length !== 12) return null
  const states: SeasonMonth[] = ['best', 'possible', 'closed']
  const sentence = states
    .map((state) => ({ state, runs: seasonRuns(months, state) }))
    .filter(({ runs }) => runs.length > 0)
    .map(({ state, runs }) => `${SEASON_LEADS[state]} ${seasonPhrase(runs)}.`)
    .join(' ')
  const best = seasonRuns(months, 'best')
  const bestMonths = best === 'all year' ? best : joinWords(best)
  return { bestMonths: bestMonths || null, sentence }
}

type SearchableDestination = { name: string; summary: string; region: Region }

/** The list search (spec M1-03 AC-3): name, summary or region name, ignoring case and outer spaces. */
export function matchesDestination(destination: SearchableDestination, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [destination.name, destination.summary, REGION_NAMES[destination.region]].some((text) =>
    text.toLowerCase().includes(needle),
  )
}

type ListTrip = z.infer<typeof schemas.PublicTripListItemDto>
export type SummaryTrip = Pick<ListTrip, 'scheduleLabel' | 'startingPrice' | 'nextDeparture' | 'primaryDestination'>
/** Display values worked out from a destination's trips (spec M1-03 Decision 4); never saved. */
export type TripSummary = { scheduleLabel: string | null; lowestPrice: number | null; nextDeparture: string | null }

/** The first schedule label, the lowest public price and the earliest upcoming departure of some trips. */
export function summarizeTrips(trips: readonly SummaryTrip[]): TripSummary {
  const prices = trips.flatMap((trip) => (trip.startingPrice === null ? [] : [trip.startingPrice]))
  const dates = trips.flatMap((trip) => (trip.nextDeparture ? [trip.nextDeparture.startDate] : [])).sort()
  return {
    scheduleLabel: trips.find((trip) => trip.scheduleLabel)?.scheduleLabel ?? null,
    lowestPrice: prices.length > 0 ? Math.min(...prices) : null,
    nextDeparture: dates[0] ?? null,
  }
}

/** summarizeTrips per destination slug, counting each trip for its first destination only (Decision 4). */
export function summarizeTripsByDestination(trips: readonly SummaryTrip[]): Record<string, TripSummary> {
  const groups = new Map<string, SummaryTrip[]>()
  for (const trip of trips) {
    const slug = trip.primaryDestination?.slug
    if (slug) groups.set(slug, [...(groups.get(slug) ?? []), trip])
  }
  return Object.fromEntries([...groups].map(([slug, group]) => [slug, summarizeTrips(group)]))
}

export type DestinationSort = 'popularity' | 'price' | 'departure'

/** The `sort` URL value; anything unknown is Popularity (spec M1-03 AC-3). */
export function parseDestinationSort(value: string | null): DestinationSort {
  if (value === 'price' || value === 'departure') return value
  return 'popularity'
}

/**
 * A meta description of at most `max` characters, cut after the last whole word (no "...") and without a trailing
 * comma or colon (spec M1-07 AC-11). Google shows about 155 to 160 characters.
 */
export function clampDescription(text: string, max = 160): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max + 1)
  return cut
    .slice(0, cut.lastIndexOf(' '))
    .trimEnd()
    .replace(/[,;:]$/, '')
}

/** Ascending, with null values last; ties keep their order (Array.sort is stable). */
export function compareNullsLast<Value extends number | string>(a: Value | null, b: Value | null): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null)
  if (a === b) return 0
  return a < b ? -1 : 1
}

/**
 * The list order (spec M1-03 Decision 3): Popularity keeps the API's order (staff order); Price and Next departure
 * use the trip summaries, missing values last and ties in the API's order. Without summaries the API's order stays.
 */
export function sortDestinations<Item extends { slug: string }>(
  destinations: readonly Item[],
  summaries: Record<string, TripSummary> | null,
  sort: DestinationSort,
): Item[] {
  if (sort === 'popularity' || !summaries) return [...destinations]
  const key = sort === 'price' ? 'lowestPrice' : 'nextDeparture'
  return [...destinations].sort((a, b) =>
    compareNullsLast(summaries[a.slug]?.[key] ?? null, summaries[b.slug]?.[key] ?? null),
  )
}

/** Next.js search params as URLSearchParams, repeated keys kept (`?status=new&status=quoted`). */
export const toSearchParams = (record: Record<string, string | string[] | undefined>) =>
  new URLSearchParams(Object.entries(record).flatMap(([key, value]) => [value ?? []].flat().map((item) => [key, item])))

/**
 * The admin dialogs (staff invite and role, M2-06; quotation sharing, M4-04): a card near the bottom of
 * the screen on phones, with the shared 16 px gap around it (spec M9-06), centred from 640 px; they grow in, and do not move with
 * reduced motion (spec M2-06 AC-12, DESIGN.md "Motion").
 */
export const SHEET_DIALOG =
  'top-auto bottom-4 flex max-h-viewport-lg max-w-none translate-y-0 flex-col gap-4 overflow-y-auto rounded-2xl border bg-card p-5 text-base text-card-foreground shadow-lg ring-0 duration-300 ease-out motion-reduce:animate-none sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2'

/** "Choose from gallery" (spec M9-04): tall, with its photos scrolling inside, in a dialog of its own or in another's place. */
export const PICKER_DIALOG =
  'top-1/2 bottom-auto flex h-dvh max-h-viewport-lg max-w-3xl -translate-y-1/2 flex-col gap-0 overflow-hidden p-0 sm:top-1/2 sm:bottom-auto sm:max-w-3xl sm:p-0'

/** Saves a file the browser holds under a name, through a short-lived object URL. */
export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

/** `?page=2` as a page number; anything else is the first page (spec M5-02 AC-3, M5-04 AC-6). */
export const pageFrom = (value: string | string[] | undefined) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}
