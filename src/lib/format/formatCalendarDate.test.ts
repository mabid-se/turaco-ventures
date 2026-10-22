import { describe, expect, it } from 'vitest'
import { formatCalendarDate } from './formatCalendarDate'

describe('formatCalendarDate', () => {
  it('formats a YYYY-MM-DD value without shifting the calendar date', () => {
    expect(formatCalendarDate('2026-05-12')).toBe('May 12th, 2026')
  })

  it('formats the first day of a year without shifting', () => {
    expect(formatCalendarDate('2026-01-01')).toBe('January 1st, 2026')
  })

  it('returns N/A for a date-only value with an invalid month', () => {
    expect(formatCalendarDate('2026-13-01')).toBe('N/A')
  })

  it('returns N/A for a date-only value with an impossible day', () => {
    expect(formatCalendarDate('2026-02-30')).toBe('N/A')
  })

  it('returns N/A for a malformed date-only value', () => {
    expect(formatCalendarDate('12/05/2026')).toBe('N/A')
  })
})
