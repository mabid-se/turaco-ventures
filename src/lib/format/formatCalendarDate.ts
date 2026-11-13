import { addDays, format } from 'date-fns'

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
