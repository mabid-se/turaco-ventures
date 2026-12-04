import { describe, expect, it } from 'vitest'

import { NARAN } from '@/test/handlers/admin-destinations'

import {
  bestSeasonText,
  destinationCountLine,
  destinationDetailsLine,
  destinationGlanceLine,
  readyChecks,
  type SeasonMonth,
} from './destinations'

const months = (spec: string): SeasonMonth[] =>
  spec.split('').map((letter) => ({ b: 'best', p: 'possible', c: 'closed' })[letter] as SeasonMonth)

const naran = NARAN

describe('the best season text, built as the API builds it (spec M3-03 AC-6)', () => {
  it('joins the best months into runs', () => {
    expect(bestSeasonText(months('cccpbbbbbpcc'))).toBe('May–Sep')
    expect(bestSeasonText(months('ppbpppbbpppp'))).toBe('Mar, Jul–Aug')
  })

  it('wraps a season over the new year, and gives nothing without a best month', () => {
    expect(bestSeasonText(months('bbpppppppppb'))).toBe('Dec–Feb')
    expect(bestSeasonText(months('pppppppppppp'))).toBeNull()
  })
})

describe('the destination lines (spec M3-03 AC-1, AC-11)', () => {
  it('counts destinations', () => {
    expect(destinationCountLine(8)).toBe('8 destinations')
    expect(destinationCountLine(1)).toBe('1 destination')
  })

  it('sums up the Details section and At a glance', () => {
    expect(destinationDetailsLine(naran)).toBe('Khyber Pakhtunkhwa · Published · best May–Sep')
    expect(destinationGlanceLine(naran)).toBe('Published · May–Sep · 2 photos · 2 attractions')
    expect(destinationDetailsLine({ ...naran, isPublished: false, bestSeason: null })).toBe(
      'Khyber Pakhtunkhwa · Draft',
    )
  })

  it('lists what the website still needs', () => {
    expect(readyChecks(naran)).toEqual([
      { label: 'Summary and description', done: true },
      { label: 'Best season set', done: true },
      { label: 'A cover photo', done: true },
      { label: 'Captions on every photo (1 of 2)', done: false },
    ])
    expect(readyChecks({ ...naran, images: [], bestSeason: null })).toEqual([
      { label: 'Summary and description', done: true },
      { label: 'Best season set', done: false },
      { label: 'A cover photo', done: false },
    ])
  })
})
