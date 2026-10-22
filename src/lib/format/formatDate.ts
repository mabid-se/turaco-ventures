import { tz } from '@date-fns/tz'
import { format } from 'date-fns'

const KARACHI = tz('Asia/Karachi')

export function formatDate(isoInstant: string): string {
  if (!isoInstant) return 'N/A'

  const date = new Date(isoInstant)
  if (Number.isNaN(date.getTime())) return 'N/A'

  return format(date, 'MMMM do, yyyy', { in: KARACHI })
}
