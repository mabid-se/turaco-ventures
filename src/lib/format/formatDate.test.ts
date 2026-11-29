import { describe, expect, it } from 'vitest'
import { formatDate, formatDateTime, formatTime } from './formatDate'

describe('formatDateTime (spec M2-04 AC-3)', () => {
  it('formats an instant as the Pakistan date and time', () => {
    expect(formatDateTime('2026-11-17T04:42:00Z')).toBe('November 17th, 2026, 9:42 AM')
    expect(formatDateTime('2026-11-16T14:30:00Z')).toBe('November 16th, 2026, 7:30 PM')
  })

  it('uses the Pakistan day and 12 AM just after midnight there', () => {
    expect(formatDateTime('2026-11-16T19:15:00Z')).toBe('November 17th, 2026, 12:15 AM')
  })

  it('returns N/A for an invalid or empty input', () => {
    expect(formatDateTime('not-a-date')).toBe('N/A')
    expect(formatDateTime('')).toBe('N/A')
  })
})

describe('formatDate', () => {
  it('formats an iso instant as May 12th, 2026 in Asia/Karachi', () => {
    expect(formatDate('2026-05-12T10:00:00+05:00')).toBe('May 12th, 2026')
  })

  it('formats the required ordinal suffix days correctly', () => {
    const days = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 31]

    const results = days.map((day) => formatDate(`2026-05-${String(day).padStart(2, '0')}T12:00:00+05:00`))

    expect(results).toEqual([
      'May 1st, 2026',
      'May 2nd, 2026',
      'May 3rd, 2026',
      'May 4th, 2026',
      'May 11th, 2026',
      'May 12th, 2026',
      'May 13th, 2026',
      'May 21st, 2026',
      'May 22nd, 2026',
      'May 23rd, 2026',
      'May 31st, 2026',
    ])
  })

  it('uses the Pakistan day for a near-midnight UTC instant', () => {
    expect(formatDate('2026-05-12T20:30:00Z')).toBe('May 13th, 2026')
  })

  it('returns N/A for an invalid date input', () => {
    expect(formatDate('not-a-date')).toBe('N/A')
  })

  it('returns N/A for an empty date input', () => {
    expect(formatDate('')).toBe('N/A')
  })
})

describe('formatTime (spec M2-05 UI states)', () => {
  it('gives the Pakistan clock time of an instant', () => {
    expect(formatTime('2026-11-17T04:42:00.000Z')).toBe('9:42 AM')
    expect(formatTime('2026-11-17T14:30:00.000Z')).toBe('7:30 PM')
  })

  it('returns N/A for an invalid instant', () => {
    expect(formatTime('nope')).toBe('N/A')
  })
})
