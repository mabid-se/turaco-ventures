import { describe, expect, it } from 'vitest'

import { formatClockTime } from './formatClockTime'

describe('formatClockTime (spec M1-04 AC-6)', () => {
  it('shows an itinerary stop time in the 12-hour format', () => {
    expect(formatClockTime('07:00')).toBe('7:00 AM')
    expect(formatClockTime('09:30')).toBe('9:30 AM')
    expect(formatClockTime('19:30')).toBe('7:30 PM')
  })

  it('shows midnight and noon', () => {
    expect(formatClockTime('00:15')).toBe('12:15 AM')
    expect(formatClockTime('12:00')).toBe('12:00 PM')
  })

  it('shows a value that is not HH:mm as the API sent it', () => {
    expect(formatClockTime('7 am')).toBe('7 am')
    expect(formatClockTime('25:00')).toBe('25:00')
  })
})
