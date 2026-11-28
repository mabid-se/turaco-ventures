import { tz } from '@date-fns/tz'
import { format } from 'date-fns'

const KARACHI = tz('Asia/Karachi')

export function formatDate(isoInstant: string): string {
  if (!isoInstant) return 'N/A'

  const date = new Date(isoInstant)
  if (Number.isNaN(date.getTime())) return 'N/A'

  return format(date, 'MMMM do, yyyy', { in: KARACHI })
}

/** An instant as the Pakistan date and time, "November 17th, 2026, 9:42 AM" (spec M2-04 AC-3: when a lead came in). */
export function formatDateTime(isoInstant: string): string {
  const day = formatDate(isoInstant)
  if (day === 'N/A') return day

  return `${day}, ${format(new Date(isoInstant), 'h:mm a', { in: KARACHI })}`
}

/** An instant as the Pakistan clock time, "9:42 AM" (spec M2-05: "Website (9:42 AM)"). */
export function formatTime(isoInstant: string): string {
  const date = new Date(isoInstant)
  if (!isoInstant || Number.isNaN(date.getTime())) return 'N/A'

  return format(date, 'h:mm a', { in: KARACHI })
}
