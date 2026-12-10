import { describe, expect, it } from 'vitest'

import { formatMonth } from './formatMonth'

describe('formatMonth (spec M5-07 AC-4, UI states)', () => {
  it('shows a YYYY-MM month as "October 2026"', () => {
    expect(formatMonth('2026-10')).toBe('October 2026')
    expect(formatMonth('2027-01')).toBe('January 2027')
  })

  it('shows "N/A" for a broken value', () => {
    expect(formatMonth('')).toBe('N/A')
    expect(formatMonth('2026-13')).toBe('N/A')
  })
})
