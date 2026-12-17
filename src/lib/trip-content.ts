import { z } from 'zod'

import { richTextSchema } from '@/lib/rich-text'

import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import type { DepartureStatus, TripDeparture, TripDetail } from '@/lib/trips-admin'

// The itinerary, inclusions and departure forms (spec M3-07): their rules with the mockup `m3-06` words, and the
// request bodies. Nothing worked out here is saved; the API numbers the days and checks every rule again.

type TripMeal = components['schemas']['TripMeal']
type ItineraryRequest = components['schemas']['ReplaceTripDaysDto']
type InclusionsRequest = components['schemas']['ReplaceTripInclusionsDto']
type NewDeparture = components['schemas']['CreateDepartureDto']
export type DepartureChanges = components['schemas']['UpdateDepartureDto']

export const MAX_DAYS = 30
export const MAX_STOPS = 15
export const MAX_INCLUSIONS = 40
export const MEAL_OPTIONS: { value: TripMeal; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
]

const optionalText = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer`)

/** One day in the day dialog (AC-3): title and details are required; up to 15 timed stops. */
export const daySchema = z.object({
  title: z.string().trim().min(1, "Enter the day's title").max(120, 'Use 120 characters or fewer'),
  details: richTextSchema({
    max: 5000,
    required: 'Write what happens on this day',
    tooLong: 'Use 5,000 characters or fewer',
  }),
  meals: z.array(z.enum(['breakfast', 'lunch', 'dinner'])),
  overnightPlace: optionalText(80),
  travelTime: optionalText(80),
  stops: z
    .array(
      z.object({
        time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 09:30'),
        label: z.string().trim().min(1, 'Say what happens at this time').max(120, 'Use 120 characters or fewer'),
      }),
    )
    .max(MAX_STOPS, `Use ${MAX_STOPS} stops or fewer`),
})

export type DayValues = z.output<typeof daySchema>
/** A day in the itinerary dialog; `key` keeps its place in the list while days move. */
export type DayDraft = DayValues & { key: string }

export const dayDraftsOf = (trip: Pick<TripDetail, 'days'>): DayDraft[] =>
  trip.days.map((day) => ({
    key: day.id,
    title: day.title,
    details: day.details,
    meals: [...day.meals],
    overnightPlace: day.overnightPlace ?? '',
    travelTime: day.travelTime ?? '',
    stops: day.stops.map(({ time, label }) => ({ time, label })),
  }))

export const emptyDay = (key: string): DayDraft => ({
  key,
  title: '',
  details: '',
  meals: [],
  overnightPlace: '',
  travelTime: '',
  stops: [],
})

/** `PUT .../days` (AC-2): the whole list in order, with the Day 0 switch (AC-5). */
export const itineraryBody = (days: readonly DayDraft[], startsNightBefore: boolean): ItineraryRequest => ({
  startsNightBefore,
  days: days.map((day) => ({
    title: day.title.trim(),
    details: day.details.trim(),
    meals: day.meals,
    overnightPlace: day.overnightPlace.trim() || null,
    travelTime: day.travelTime.trim() || null,
    stops: day.stops.map((stop) => ({ time: stop.time, label: stop.label.trim() })),
  })),
})

export type InclusionLists = { included: string[]; excluded: string[] }

export const inclusionListsOf = (trip: Pick<TripDetail, 'inclusions'>): InclusionLists => ({
  included: trip.inclusions.filter((line) => line.kind === 'included').map((line) => line.text),
  excluded: trip.inclusions.filter((line) => line.kind === 'excluded').map((line) => line.text),
})

const filled = (lines: readonly string[]) => lines.map((line) => line.trim()).filter(Boolean)

/** `PUT .../inclusions` (AC-6): the included lines, then the not included ones; empty lines dropped. */
export const inclusionsBody = (lists: InclusionLists): InclusionsRequest => ({
  inclusions: [
    ...filled(lists.included).map((text) => ({ kind: 'included' as const, text })),
    ...filled(lists.excluded).map((text) => ({ kind: 'excluded' as const, text })),
  ],
})

const LIST_NAMES = { included: 'Included', excluded: 'Not included' } as const

/** The mockup's warning for a line given twice in one list (any case), which the API refuses. */
export function repeatedLine(lists: InclusionLists) {
  for (const kind of ['included', 'excluded'] as const) {
    const seen = new Set<string>()
    for (const line of filled(lists[kind])) {
      if (seen.has(line.toLowerCase())) {
        return `“${line}” is already in ${LIST_NAMES[kind]}. Remove one of them, then save.`
      }
      seen.add(line.toLowerCase())
    }
  }
  return null
}

const MAX_SEATS = 500
const MAX_PRICE = 10_000_000
const rupees = (text: string) => Number(text.replaceAll(',', ''))
const isRupees = (text: string) => /^\d{1,3}(,?\d{3})*$/.test(text) && rupees(text) >= 1 && rupees(text) <= MAX_PRICE
const isSeats = (text: string, min: number) => /^\d{1,3}$/.test(text) && Number(text) >= min

/**
 * The departure dialog (AC-8): a new date is today or later in Pakistan; a saved one may stay in the past, so a past
 * departure can still be marked completed (as the API decides).
 */
export const departureSchema = (today: string, savedDate?: string) =>
  z
    .object({
      startDate: z.string(),
      seatsTotal: z.string().trim(),
      seatsTaken: z.string().trim(),
      priceOverride: z.string().trim(),
      status: z.enum(['scheduled', 'cancelled', 'completed']),
    })
    .superRefine((values, context) => {
      const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
      if (!values.startDate) issue('startDate', 'Pick the start date')
      else if (values.startDate !== savedDate && values.startDate < today) {
        issue('startDate', 'Pick today or a later date')
      }
      const total = isSeats(values.seatsTotal, 1) && Number(values.seatsTotal) <= MAX_SEATS
      if (!total) issue('seatsTotal', `Enter 1 to ${MAX_SEATS} seats`)
      if (values.seatsTaken && !isSeats(values.seatsTaken, 0)) issue('seatsTaken', 'Enter the seats taken')
      else if (total && Number(values.seatsTaken) > Number(values.seatsTotal)) {
        issue('seatsTaken', 'Seats taken cannot be more than the seats in total')
      }
      if (values.priceOverride && !isRupees(values.priceOverride)) {
        issue('priceOverride', 'Enter the price in whole rupees')
      }
    })

export type DepartureValues = z.output<ReturnType<typeof departureSchema>>

export const departureDefaults = (departure?: TripDeparture): DepartureValues => ({
  startDate: departure?.startDate ?? '',
  seatsTotal: departure ? String(departure.seatsTotal) : '',
  seatsTaken: departure ? String(departure.seatsTaken) : '',
  priceOverride: departure?.priceOverride != null ? String(departure.priceOverride) : '',
  status: departure?.status ?? ('scheduled' satisfies DepartureStatus),
})

/** `POST` for a new departure; for a saved one only the changed fields (an empty price clears it). */
export function departureBody(values: DepartureValues): NewDeparture
export function departureBody(values: DepartureValues, saved: TripDeparture): DepartureChanges
export function departureBody(values: DepartureValues, saved?: TripDeparture): NewDeparture | DepartureChanges {
  const sent = {
    startDate: values.startDate,
    seatsTotal: Number(values.seatsTotal),
    seatsTaken: Number(values.seatsTaken || 0),
    priceOverride: values.priceOverride ? rupees(values.priceOverride) : null,
  }
  if (!saved) return sent
  const all: DepartureChanges = { ...sent, status: values.status }
  return Object.fromEntries(
    Object.entries(all).filter(([key, value]) => saved[key as keyof DepartureChanges] !== value),
  ) as DepartureChanges
}

/** The 409 of a departure save (AC-9). */
export const departureClash = (startDate: string) =>
  `This trip already has a departure on ${formatCalendarDate(startDate)}. Pick another date, or change that departure.`
