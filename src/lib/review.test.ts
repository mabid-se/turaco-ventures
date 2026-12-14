import { describe, expect, it } from 'vitest'

import { publicName, recentMonths } from './review'

describe('publicName (spec M5-07 AC-4)', () => {
  it('shows the first name, the last initial and the city', () => {
    expect(publicName('Amna Siddiqui', 'Lahore')).toBe('Amna S. from Lahore')
    expect(publicName('Amna Siddiqui', null)).toBe('Amna S.')
    expect(publicName('Bilal', 'Karachi')).toBe('Bilal from Karachi')
  })
})

describe('recentMonths (spec M5-07 AC-4, Assumptions)', () => {
  it('lists the current month and the 11 before, newest first', () => {
    const months = recentMonths('2026-12-10')
    expect(months).toHaveLength(12)
    expect(months[0]).toBe('2026-12')
    expect(months.at(-1)).toBe('2026-01')
    expect(recentMonths('2026-03-01').slice(0, 4)).toEqual(['2026-03', '2026-02', '2026-01', '2025-12'])
  })
})
