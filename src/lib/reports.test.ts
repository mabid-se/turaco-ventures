import { describe, expect, it } from 'vitest'

import { reportRows } from '@/test/handlers/reports'

import { quotedRunCount, rangePhrase, reportCsvName, reportPresets, reportRangeOf, reportSearch } from './reports'

const TODAY = '2026-12-11'
const params = (search: string) => new URLSearchParams(search)

describe('reportPresets (spec M6-06 AC-2)', () => {
  it('offers this month, last month and this year', () => {
    expect(reportPresets(TODAY)).toEqual([
      { label: 'This month', range: { from: '2026-12-01', to: '2026-12-31' } },
      { label: 'Last month', range: { from: '2026-11-01', to: '2026-11-30' } },
      { label: 'This year', range: { from: '2026-01-01', to: '2026-12-31' } },
    ])
  })

  it('goes back a year for last month in January', () => {
    expect(reportPresets('2027-01-05')[1]!.range).toEqual({ from: '2026-12-01', to: '2026-12-31' })
  })
})

describe('reportRangeOf, the range from the URL (spec M6-06 AC-2)', () => {
  it('opens this month without dates', () => {
    expect(reportRangeOf(params(''), TODAY)).toEqual({ from: '2026-12-01', to: '2026-12-31' })
  })

  it('keeps the two days of the URL', () => {
    expect(reportRangeOf(params('from=2025-01-01&to=2026-12-31'), TODAY)).toEqual({
      from: '2025-01-01',
      to: '2026-12-31',
    })
  })

  it('puts the days in order', () => {
    expect(reportRangeOf(params('from=2026-11-30&to=2026-11-01'), TODAY)).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    })
  })

  it('opens this month when a day is missing or not a real day', () => {
    expect(reportRangeOf(params('from=2026-11-01'), TODAY)).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(reportRangeOf(params('from=2026-02-30&to=2026-03-31'), TODAY)).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    })
  })
})

describe('the report words (spec M6-06 AC-3, AC-4, AC-10)', () => {
  it('names a whole month by its name, any other range by its days', () => {
    expect(rangePhrase({ from: '2026-12-01', to: '2026-12-31' })).toBe('in December 2026')
    expect(rangePhrase({ from: '2026-02-01', to: '2026-02-28' })).toBe('in February 2026')
    expect(rangePhrase({ from: '2026-12-01', to: '2026-12-15' })).toBe('December 1st to 15th, 2026')
    expect(rangePhrase({ from: '2026-11-01', to: '2026-12-31' })).toBe('November 1st to December 31st, 2026')
  })

  it('counts the runs with a quotation (Q1 A)', () => {
    expect(quotedRunCount(reportRows)).toBe(2)
    expect(quotedRunCount([])).toBe(0)
  })

  it("names the CSV as the API does, and puts the range in the page's search", () => {
    const range = { from: '2026-12-01', to: '2026-12-31' }
    expect(reportCsvName(range)).toBe('trip-runs-2026-12-01-to-2026-12-31.csv')
    expect(reportSearch(range)).toBe('?from=2026-12-01&to=2026-12-31')
  })
})
