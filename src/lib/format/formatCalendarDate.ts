import { format } from 'date-fns'

const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatCalendarDate(value: string): string {
  const match = CALENDAR_DATE_PATTERN.exec(value)
  if (!match) return 'N/A'

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  date.setFullYear(year)

  const isRealDate =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day

  if (!isRealDate) return 'N/A'

  return format(date, 'MMMM do, yyyy')
}
