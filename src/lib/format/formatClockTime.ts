const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

/**
 * An itinerary stop's Pakistan time from the API (`07:00`, `HH:mm`) as "7:00 AM" (STANDARDS 13.4, spec M1-04 AC-6).
 * It is a wall-clock time, so no timezone applies; any other value is shown as the API sent it.
 */
export function formatClockTime(value: string): string {
  const match = CLOCK_TIME_PATTERN.exec(value)
  if (!match) return value
  const hours = Number(match[1])
  const period = hours < 12 ? 'AM' : 'PM'
  return `${hours % 12 || 12}:${match[2]} ${period}`
}
