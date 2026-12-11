import { endOfMonth, endOfYear, startOfMonth, startOfYear, subMonths } from 'date-fns'

import type { ChipRange, RangePreset } from '@/app/_components/shared/DateRangeChip'
import type { components } from '@/lib/api/generated/schema'
import {
  calendarDateFromDate,
  dateFromCalendarDate,
  formatCalendarRange,
  isCalendarDate,
} from '@/lib/format/formatCalendarDate'
import { formatMonth } from '@/lib/format/formatMonth'

// The trip runs report (spec M6-06, mockup `m6-04`; API M6-06): the range in the URL, its presets and its words.

export type TripRunsReport = components['schemas']['TripRunsReportDto']
export type ReportRow = components['schemas']['TripRunsReportRowDto']
/** Both days as `YYYY-MM-DD`, both included. */
export type ReportRange = ChipRange

const dayOf = (date: Date) => calendarDateFromDate(date)

const monthOf = (day: Date): ReportRange => ({ from: dayOf(startOfMonth(day)), to: dayOf(endOfMonth(day)) })

/** AC-2: "This month", "Last month" and "This year" in the range picker. */
export function reportPresets(today: string): RangePreset[] {
  const day = dateFromCalendarDate(today) ?? new Date()
  return [
    { label: 'This month', range: monthOf(day) },
    { label: 'Last month', range: monthOf(subMonths(day, 1)) },
    { label: 'This year', range: { from: dayOf(startOfYear(day)), to: dayOf(endOfYear(day)) } },
  ]
}

/** AC-2: the URL's two days, in order; this month when either is missing or not a real day. */
export function reportRangeOf(params: URLSearchParams, today: string): ReportRange {
  const days = [params.get('from') ?? '', params.get('to') ?? '']
  if (!days.every(isCalendarDate)) return reportPresets(today)[0]!.range
  const [from, to] = days.sort()
  return { from: from!, to: to! }
}

/** `?from=2026-12-01&to=2026-12-31`, the page's search (Data and transaction behavior). */
export const reportSearch = ({ from, to }: ReportRange) => `?${new URLSearchParams({ from, to }).toString()}`

/** AC-10: the file name the API gives (API M6-06 AC-7). */
export const reportCsvName = ({ from, to }: ReportRange) => `trip-runs-${from}-to-${to}.csv`

/** AC-3: "in December 2026" for one whole month, else "December 1st to 15th, 2026". */
export function rangePhrase(range: ReportRange): string {
  const start = dateFromCalendarDate(range.from)
  if (start && range.from === monthOf(start).from && range.to === monthOf(start).to) {
    return `in ${formatMonth(range.from.slice(0, 7))}`
  }
  return formatCalendarRange(range.from, range.to)
}

/** AC-4 (Q1 A): the runs that have a quotation, counted for display only. */
export const quotedRunCount = (rows: readonly Pick<ReportRow, 'expected'>[]) =>
  rows.filter((row) => row.expected !== null).length
