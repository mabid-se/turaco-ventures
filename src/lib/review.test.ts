import { describe, expect, it } from 'vitest'

import { publicName, recentMonths, reviewSchema } from './review'

const valid = { rating: 5, text: 'A lovely trip with a patient guide.', tripId: '', travelMonth: '' }
const errorsFor = (values: object) => {
  const result = reviewSchema.safeParse({ ...valid, ...values })
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('reviewSchema (spec M5-07 AC-5)', () => {
  it('accepts 1 to 5 stars and 20 to 1,000 characters', () => {
    expect(errorsFor({})).toEqual({})
    expect(errorsFor({ rating: 1, text: 'a'.repeat(20) })).toEqual({})
    expect(errorsFor({ text: 'a'.repeat(1000) })).toEqual({})
  })

  it('asks for stars and at least 20 characters after trimming', () => {
    expect(errorsFor({ rating: 0 })).toEqual({ rating: 'Pick 1 to 5 stars' })
    expect(errorsFor({ text: `   ${'a'.repeat(19)}   ` })).toEqual({ text: 'Write at least 20 characters.' })
    expect(errorsFor({ text: 'a'.repeat(1001) })).toEqual({ text: 'Keep the review to 1,000 characters.' })
  })
})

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
