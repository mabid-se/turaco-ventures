import { describe, expect, it } from 'vitest'

import { cityOf, isCount, otherCityIssues } from './quote-form'

describe('quote form helpers (spec M1-05, M1-06; used by the staff lead form, M4-02)', () => {
  it('accepts whole numbers within the limits only', () => {
    expect(isCount('3', 1)).toBe(true)
    expect(isCount(' 365 ', 1, 365)).toBe(true)
    expect(isCount('0', 1)).toBe(false)
    expect(isCount('366', 1, 365)).toBe(false)
    expect(isCount('1.5', 0)).toBe(false)
    expect(isCount('', 0)).toBe(false)
  })

  it('asks "Which city?" for Other city, up to 120 characters (spec M1-06 Decision Q5)', () => {
    expect(otherCityIssues('other', '', 'otherCity')).toEqual([['otherCity', 'Enter your city']])
    expect(otherCityIssues('other', 'x'.repeat(121), 'otherCity')).toEqual([
      ['otherCity', 'Use at most 120 characters'],
    ])
    expect(otherCityIssues('Karachi', '', 'otherCity')).toEqual([])
  })

  it('sends the listed city, or the typed one for Other city', () => {
    expect(cityOf('Lahore', '')).toBe('Lahore')
    expect(cityOf('other', ' Gilgit ')).toBe('Gilgit')
  })
})
