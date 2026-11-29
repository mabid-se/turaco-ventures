import { tz } from '@date-fns/tz'
import { addDays, differenceInCalendarDays, format } from 'date-fns'

const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/** A date-only value (`2026-05-12`) as a local date at midnight, or null when it is not a real calendar date. */
function parseCalendarDate(value: string): Date | null {
  const match = CALENDAR_DATE_PATTERN.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  date.setFullYear(year)

  const isRealDate = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return isRealDate ? date : null
}

export function formatCalendarDate(value: string): string {
  const date = parseCalendarDate(value)
  return date ? format(date, 'MMMM do, yyyy') : 'N/A'
}

/** The calendar date `days` later, as `YYYY-MM-DD` (spec M1-04 AC-7: a departure's last day); null when invalid. */
export function addCalendarDays(value: string, days: number): string | null {
  const date = parseCalendarDate(value)
  return date ? format(addDays(date, days), 'yyyy-MM-dd') : null
}

/** "Thursday" for a date-only value, never shifted by the timezone (spec M1-04 AC-6, AC-7). */
export function formatCalendarWeekday(value: string): string {
  const date = parseCalendarDate(value)
  return date ? format(date, 'EEEE') : 'N/A'
}

/** Today on the Pakistan calendar, as `YYYY-MM-DD` (spec M1-05 AC-7, AC-8: no travel date before it). */
export function pakistanToday(now: Date = new Date()): string {
  return format(now, 'yyyy-MM-dd', { in: tz('Asia/Karachi') })
}

/** A date-only value as the local midnight Date the date picker works with; null when empty or invalid. */
export function dateFromCalendarDate(value: string): Date | null {
  return parseCalendarDate(value)
}

/** The local calendar date of a Date from the date picker, as `YYYY-MM-DD`. */
export function calendarDateFromDate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/** "Fri" for a date-only value (spec M2-05: "5 days (Fri-Tue)"). */
export function formatCalendarWeekdayShort(value: string): string {
  const date = parseCalendarDate(value)
  return date ? format(date, 'EEE') : 'N/A'
}

/** The days of a date range with both ends counted (December 4th to 8th is 5); null when invalid or reversed. */
export function countCalendarDays(start: string, end: string): number | null {
  const from = parseCalendarDate(start)
  const to = parseCalendarDate(end)
  if (!from || !to) return null
  const days = differenceInCalendarDays(to, from) + 1
  return days > 0 ? days : null
}
