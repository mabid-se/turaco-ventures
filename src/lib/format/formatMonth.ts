import { format } from 'date-fns'

/** A `YYYY-MM` month as "October 2026" (spec M5-07 UI states); a broken value shows "N/A". */
export function formatMonth(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  const monthNumber = Number(match?.[2])
  if (!match || monthNumber < 1 || monthNumber > 12) return 'N/A'
  return format(new Date(Number(match[1]), monthNumber - 1, 1), 'MMMM yyyy')
}
