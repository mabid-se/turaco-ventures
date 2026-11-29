import { describe, expect, it } from 'vitest'
import {
  addCalendarDays,
  calendarDateFromDate,
  countCalendarDays,
  dateFromCalendarDate,
  formatCalendarDate,
  formatCalendarWeekday,
  formatCalendarWeekdayShort,
  pakistanToday,
} from './formatCalendarDate'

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

describe('pakistanToday (spec M1-05 AC-7, AC-8)', () => {
  it('is the calendar date in Pakistan, a day ahead of UTC late in the evening', () => {
    expect(pakistanToday(new Date('2026-11-14T20:30:00Z'))).toBe('2026-11-15')
    expect(pakistanToday(new Date('2026-11-14T18:59:00Z'))).toBe('2026-11-14')
  })
})

describe('dateFromCalendarDate and calendarDateFromDate (spec M1-05 AC-7, the date picker)', () => {
  it('round-trips a calendar date through the local Date the calendar uses', () => {
    const date = dateFromCalendarDate('2026-11-20')
    expect(date?.getFullYear()).toBe(2026)
    expect(date?.getMonth()).toBe(10)
    expect(date?.getDate()).toBe(20)
    expect(calendarDateFromDate(new Date(2026, 10, 20))).toBe('2026-11-20')
    expect(calendarDateFromDate(new Date(2027, 0, 1, 23, 59))).toBe('2027-01-01')
  })

  it('returns null for an empty or impossible value', () => {
    expect(dateFromCalendarDate('')).toBeNull()
    expect(dateFromCalendarDate('2026-02-30')).toBeNull()
  })
})

describe('formatCalendarWeekdayShort and countCalendarDays (spec M2-05 UI states)', () => {
  it('gives the short weekday of a date-only value', () => {
    expect(formatCalendarWeekdayShort('2026-12-04')).toBe('Fri')
    expect(formatCalendarWeekdayShort('bad')).toBe('N/A')
  })

  it('counts the days of a range with both ends included', () => {
    expect(countCalendarDays('2026-12-04', '2026-12-08')).toBe(5)
    expect(countCalendarDays('2026-12-31', '2027-01-01')).toBe(2)
    expect(countCalendarDays('2026-12-04', '2026-12-04')).toBe(1)
  })

  it('has no count for a missing, invalid or reversed range', () => {
    expect(countCalendarDays('2026-12-08', '2026-12-04')).toBeNull()
    expect(countCalendarDays('2026-12-04', 'bad')).toBeNull()
  })
})
