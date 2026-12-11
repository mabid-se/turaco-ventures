import { addMonths, endOfMonth, startOfMonth } from 'date-fns'
import { z } from 'zod'

import type { StatusTone } from '@/app/_components/shared/StatusBadge'
import type { components } from '@/lib/api/generated/schema'
import { TRIP_RUNS_PAGE_LINK } from '@/lib/auth'
import {
  calendarDateFromDate,
  dateFromCalendarDate,
  formatCalendarDate,
  formatCalendarRange,
} from '@/lib/format/formatCalendarDate'
import { isStaffChipValue } from '@/lib/trip-run-staff'
import { departureSpan } from '@/lib/trips'

// Trip runs (spec M6-01, mockups `m6-01` and `m6-02`): the row words, the status steps, and the New and Edit form with
// the API's limits (API M6-01) and its fill rules for a quotation or a departure (Q1 A).

type Schemas = components['schemas']
export type TripRun = Schemas['TripRunDto']
export type TripRunStatus = Schemas['TripRunStatus']
export type CreateTripRun = Schemas['CreateTripRunDto']
export type TripRunChanges = Schemas['UpdateTripRunDto']
type Quotation = Schemas['QuotationDetailDto']

export const TRIP_RUN_STATUS_ITEMS: Record<TripRunStatus, { label: string; tone: StatusTone }> = {
  planned: { label: 'Planned', tone: 'info' },
  ongoing: { label: 'Ongoing', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'secondary' },
}

/** The list's Status chip (AC-3) and Staff chip (spec M6-09 AC-7), in the API's words for the URL. */
export const TRIP_RUN_CHIPS = { status: Object.keys(TRIP_RUN_STATUS_ITEMS), staff: isStaffChipValue }

/** AC-9 (API M6-01 Q4 A): forward only; completed and cancelled are final. */
export const NEXT_STATUSES: Record<TripRunStatus, TripRunStatus[]> = {
  planned: ['ongoing', 'cancelled'],
  ongoing: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

/** "December 6th to 11th, 2026". */
export const tripRunDates = (run: Pick<TripRun, 'startDate' | 'endDate'>) =>
  formatCalendarRange(run.startDate, run.endDate)

/** The table's "Started from" (AC-2). */
export function startedFrom(run: Pick<TripRun, 'quotation' | 'departure'>) {
  if (run.quotation) return run.quotation.number
  if (run.departure) return `Departure, ${formatCalendarDate(run.departure.startDate)}`
  return 'From scratch'
}

/** The same in a card's line: "from QT-2026-0031", "departure of December 24th, 2026", "from scratch". */
export function startedFromNote(run: Pick<TripRun, 'quotation' | 'departure'>) {
  if (run.quotation) return `from ${run.quotation.number}`
  if (run.departure) return `departure of ${formatCalendarDate(run.departure.startDate)}`
  return 'from scratch'
}

/** The start-date chip's quick ranges (AC-3, mockup `m6-01`): this month, and today to three months on. */
export function tripRunPresets(today: string) {
  const day = dateFromCalendarDate(today) ?? new Date()
  return [
    {
      label: 'This month',
      range: { from: calendarDateFromDate(startOfMonth(day)), to: calendarDateFromDate(endOfMonth(day)) },
    },
    { label: 'Next 3 months', range: { from: today, to: calendarDateFromDate(addMonths(day, 3)) } },
  ]
}

/**
 * The Overview's category bar (spec M6-02 AC-6): the share of all spending in 5% steps, 1 to 20, as the mockup draws
 * it; 0 (a thin sliver) under 5%. The amounts come from the API; this only sizes the bar.
 */
export function spendBarStep(amount: number, spent: number) {
  if (spent <= 0 || amount / spent < 0.05) return 0
  return Math.round((amount / spent) * 20)
}

/** The dashboard card's "View trip runs" (AC-12): planned runs from today, as the API counts them. */
export const upcomingTripRunsLink = (today: string) => `${TRIP_RUNS_PAGE_LINK}?status=planned&from=${today}`

export type TripRunSource = 'quotation' | 'departure' | 'scratch'

const PEOPLE = /^\d{1,3}$/

export const tripRunSchema = z
  .object({
    source: z.enum(['quotation', 'departure', 'scratch']),
    quotationId: z.string(),
    tripId: z.string(),
    departureId: z.string(),
    title: z.string().trim().min(3, 'Enter at least 3 characters').max(120, 'Use 120 characters or fewer'),
    startDate: z.string().min(1, 'Choose the start date'),
    endDate: z.string().min(1, 'Choose the end date'),
    customerName: z.string().trim().min(2, 'Enter the customer or group name').max(120, 'Use 120 characters or fewer'),
    peopleCount: z
      .string()
      .trim()
      .refine((people) => PEOPLE.test(people) && Number(people) >= 1 && Number(people) <= 500, 'Enter 1 to 500 people')
      .transform(Number),
    notes: z.string().trim().max(1000, 'Use 1,000 characters or fewer'),
  })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (values.startDate && values.endDate && values.endDate < values.startDate) {
      issue('endDate', 'The end date cannot be before the start date.')
    }
    if (values.source === 'quotation' && !values.quotationId) issue('quotationId', 'Pick an accepted quotation')
    if (values.source === 'departure' && !values.tripId) issue('tripId', 'Pick the trip')
    if (values.source === 'departure' && values.tripId && !values.departureId) issue('departureId', 'Pick the date')
  })

export type TripRunFormInput = z.input<typeof tripRunSchema>
export type TripRunFormValues = z.output<typeof tripRunSchema>
/** The fields a quotation or a departure fills in (AC-4). */
export type TripRunFill = Partial<
  Pick<TripRunFormInput, 'title' | 'startDate' | 'endDate' | 'customerName' | 'peopleCount'>
>

/** An empty New trip run form, or the saved run for Edit (AC-8). */
export const tripRunDefaults = (run?: TripRun): TripRunFormInput => ({
  source: 'scratch',
  quotationId: '',
  tripId: '',
  departureId: '',
  title: run?.title ?? '',
  startDate: run?.startDate ?? '',
  endDate: run?.endDate ?? '',
  customerName: run?.customerName ?? '',
  peopleCount: run ? String(run.peopleCount) : '',
  notes: run?.notes ?? '',
})

const detailsOf = (values: TripRunFormValues) => ({
  title: values.title,
  startDate: values.startDate,
  endDate: values.endDate,
  customerName: values.customerName,
  peopleCount: values.peopleCount,
})

/** `POST /admin/trip-runs` (AC-5): every field is sent, so what the form shows is what is saved; one source id. */
export function createTripRunBody(values: TripRunFormValues): CreateTripRun {
  return {
    ...detailsOf(values),
    ...(values.notes && { notes: values.notes }),
    ...(values.source === 'quotation' && { quotationId: values.quotationId }),
    ...(values.source === 'departure' && { departureId: values.departureId }),
  }
}

/** Only the changed fields (AC-8); cleared notes go as `null`. */
export function tripRunChanges(saved: TripRun, values: TripRunFormValues): TripRunChanges {
  const after = { ...detailsOf(values), notes: values.notes || null }
  const before = { ...detailsOf(tripRunSchema.parse(tripRunDefaults(saved))), notes: saved.notes }
  const keys = Object.keys(after) as (keyof typeof after)[]
  return Object.fromEntries(keys.filter((key) => before[key] !== after[key]).map((key) => [key, after[key]]))
}

type TripLength = { title: string; durationDays: number; startsNightBefore: boolean }

/** The trip's last day from a start date, Day 0 counted (API M6-01 AC-4, the M1-04 rule). */
const endDateOf = (startDate: string, trip: TripLength) =>
  departureSpan(startDate, trip.durationDays, trip.startsNightBefore).endDate ?? startDate

const peopleText = (people: number) => (people >= 1 ? String(people) : '')

/** The quotation's first trip line by position, with its trip and people (API M6-01 notes). */
export function firstTripLine(quotation: Pick<Quotation, 'items'>) {
  const line = quotation.items
    .filter((item) => item.kind === 'trip' && item.choices?.tripId)
    .sort((a, b) => a.position - b.position)[0]
  if (!line?.choices?.tripId) return null
  return { tripId: line.choices.tripId, people: (line.choices.adults ?? 0) + (line.choices.children ?? 0) }
}

/**
 * An accepted quotation fills the form as the API would (AC-4, Q1 A): the trip line's trip, else the number as the
 * title; the travel date and the end by the trip's length; the lead's name; the line's people. The API's fallback to
 * the lead's people needs the lead, which operations may not read, so the people stay to type then.
 */
export function fillFromQuotation(quotation: Quotation, trip: TripLength | null): Required<TripRunFill> {
  const line = firstTripLine(quotation)
  const startDate = quotation.travelStartDate ?? ''
  return {
    title: trip?.title ?? quotation.number,
    startDate,
    endDate: trip && startDate ? endDateOf(startDate, trip) : '',
    customerName: quotation.lead.name,
    peopleCount: line ? peopleText(line.people) : '',
  }
}

/** A departure fills the trip's title, its dates and the seats taken (AC-4, Q2 A); staff type the group name. */
export function fillFromDeparture(departure: { startDate: string; seatsTaken: number }, trip: TripLength) {
  return {
    title: trip.title,
    startDate: departure.startDate,
    endDate: endDateOf(departure.startDate, trip),
    peopleCount: peopleText(departure.seatsTaken),
  }
}
