import { describe, expect, it } from 'vitest'
import { addCalendarDays, formatCalendarDate, formatCalendarWeekday } from './formatCalendarDate'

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

describe('addCalendarDays (spec M1-04 AC-7)', () => {
  it('adds days across a month end and a year end', () => {
    expect(addCalendarDays('2026-10-29', 3)).toBe('2026-11-01')
    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addCalendarDays('2026-05-12', 0)).toBe('2026-05-12')
  })

  it('returns null for a value that is not a calendar date', () => {
    expect(addCalendarDays('2026-02-30', 1)).toBeNull()
    expect(addCalendarDays('soon', 1)).toBeNull()
  })
})

describe('formatCalendarWeekday (spec M1-04 AC-6, AC-7)', () => {
  it('names the weekday of the calendar date as written, never shifted', () => {
    expect(formatCalendarWeekday('2026-10-29')).toBe('Thursday')
    expect(formatCalendarWeekday('2026-10-31')).toBe('Saturday')
    expect(formatCalendarWeekday('2027-01-03')).toBe('Sunday')
  })

  it('returns N/A for a malformed value', () => {
    expect(formatCalendarWeekday('29/10/2026')).toBe('N/A')
  })
})
