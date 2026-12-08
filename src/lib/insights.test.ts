import { describe, expect, it } from 'vitest'

import {
  insightsLeadsLink,
  insightsSearch,
  isPeriodTooLong,
  monthLabel,
  parseInsightsPeriod,
  periodLine,
  presetOf,
  presetPeriods,
  rateLabel,
  cityRows,
  sourceRows,
  tripRows,
} from './insights'
import { HUNZA_TRIP_ID, insightsAnswer, NARAN_TRIP_ID } from '@/test/handlers/insights'

const TODAY = '2026-11-17'
const NOVEMBER = { from: '2026-11-01', to: '2026-11-30' }

describe('insights period (spec M4-08 AC-2)', () => {
  it('works out the presets from the Pakistan day', () => {
    expect(presetPeriods(TODAY)).toEqual({
      month: NOVEMBER,
      quarter: { from: '2026-09-01', to: '2026-11-30' },
      year: { from: '2026-01-01', to: '2026-12-31' },
    })
    // Across a new year, and a February in a leap year.
    expect(presetPeriods('2028-02-10').quarter).toEqual({ from: '2027-12-01', to: '2028-02-29' })
  })

  it('names the preset a period matches; no period is this month', () => {
    expect(presetOf(null, TODAY)).toBe('month')
    expect(presetOf(NOVEMBER, TODAY)).toBe('month')
    expect(presetOf({ from: '2026-09-01', to: '2026-11-30' }, TODAY)).toBe('quarter')
    expect(presetOf({ from: '2026-01-01', to: '2026-12-31' }, TODAY)).toBe('year')
    expect(presetOf({ from: '2026-11-01', to: '2026-11-15' }, TODAY)).toBe('custom')
  })

  it('reads both days from the address, or none', () => {
    expect(parseInsightsPeriod(new URLSearchParams('from=2026-11-01&to=2026-11-30'))).toEqual(NOVEMBER)
    for (const bad of ['from=2026-11-01', 'from=2026-13-01&to=2026-12-01', 'from=2026-11-30&to=2026-11-01', '']) {
      expect(parseInsightsPeriod(new URLSearchParams(bad))).toBeNull()
    }
  })

  it('writes the period to the address, nothing for this month', () => {
    expect(insightsSearch(null)).toBe('')
    expect(insightsSearch(NOVEMBER)).toBe('?from=2026-11-01&to=2026-11-30')
  })

  it('refuses a period over 24 calendar months, as the API does', () => {
    expect(isPeriodTooLong({ from: '2025-01-01', to: '2026-12-31' })).toBe(false)
    expect(isPeriodTooLong({ from: '2024-12-31', to: '2026-12-01' })).toBe(true)
  })
})

describe('insights words (spec M4-08 AC-3, AC-5)', () => {
  it('says a period in short words', () => {
    expect(periodLine(NOVEMBER)).toBe('November 1st to 30th, 2026')
    expect(periodLine({ from: '2026-09-01', to: '2026-11-30' })).toBe('September 1st to November 30th, 2026')
    expect(periodLine({ from: '2025-12-01', to: '2026-01-31' })).toBe('December 1st, 2025 to January 31st, 2026')
    expect(periodLine({ from: '2026-11-17', to: '2026-11-17' })).toBe('November 17th, 2026')
  })

  it('names a month long, short and by one letter', () => {
    expect(monthLabel('2026-09')).toEqual({ long: 'September 2026', short: 'Sep', letter: 'S' })
  })

  it('shows a rate as a whole percent, or a dash when there is none', () => {
    expect(rateLabel(25)).toBe('25%')
    expect(rateLabel(null)).toBe('-')
  })
})

describe('insights links to the leads list (spec M4-08 AC-6)', () => {
  const base = '/admin/leads?status=invalid&statusMode=exclude'
  const dates = 'createdFrom=2026-11-01&createdTo=2026-11-30'

  it('opens the period with invalid leads left out', () => {
    expect(insightsLeadsLink(NOVEMBER, {})).toBe(`${base}&${dates}`)
  })

  it('adds a person, a source, a trip or a city', () => {
    expect(insightsLeadsLink(NOVEMBER, { assignee: 'u-1' })).toBe(
      `/admin/leads?status=invalid&statusMode=exclude&assignee=u-1&${dates}`,
    )
    expect(insightsLeadsLink(NOVEMBER, { source: 'call' })).toContain('&source=call&')
    expect(insightsLeadsLink(NOVEMBER, { trip: { values: ['none'], mode: 'include' } })).toContain('&trip=none&')
    expect(insightsLeadsLink(NOVEMBER, { cityIs: { values: ['Lahore'], mode: 'include' } })).toContain(
      '&cityIs=Lahore&',
    )
  })

  it('opens an "Other" row as the top rows excluded', () => {
    const link = insightsLeadsLink(NOVEMBER, { trip: { values: ['t-1', 'none'], mode: 'exclude' } })
    expect(link).toContain('&trip=t-1&trip=none&tripMode=exclude&')
  })

  it('opens a month within the period only', () => {
    const custom = { from: '2026-09-15', to: '2026-11-10' }
    expect(insightsLeadsLink(custom, { month: '2026-09' })).toContain('createdFrom=2026-09-15&createdTo=2026-09-30')
    expect(insightsLeadsLink(custom, { month: '2026-10' })).toContain('createdFrom=2026-10-01&createdTo=2026-10-31')
    expect(insightsLeadsLink(custom, { month: '2026-11' })).toContain('createdFrom=2026-11-01&createdTo=2026-11-10')
  })

  it('opens the confirmed leads for the Confirmed tile', () => {
    expect(insightsLeadsLink(NOVEMBER, { confirmed: true })).toBe(`/admin/leads?status=confirmed&${dates}`)
  })
})

describe('insights chart rows (spec M4-08 AC-5, AC-6, UI states)', () => {
  const answer = insightsAnswer()

  it('names each trip, "No trip chosen" and "Other trips", grey for the last two', () => {
    const rows = tripRows(answer)

    expect(rows.map((row) => [row.name, row.tone])).toEqual([
      ['Naran, Kaghan & Babusar Top', 'ocean'],
      ['Hunza Valley Escape', 'terracotta'],
      ['No trip chosen', 'grey'],
      ['Other trips', 'grey'],
    ])
    expect(rows[0]!.href).toContain(`&trip=${NARAN_TRIP_ID}&`)
    expect(rows[2]!.href).toContain('&trip=none&')
    expect(rows[3]!.href).toContain(`&trip=${NARAN_TRIP_ID}&trip=${HUNZA_TRIP_ID}&trip=none&tripMode=exclude&`)
  })

  it('names each city, "No city given" and "Other cities", with exact city links', () => {
    const rows = cityRows(answer)

    expect(rows.map((row) => row.name)).toEqual(['Lahore', 'Islamabad', 'No city given', 'Other cities'])
    expect(rows[0]!.href).toContain('&cityIs=Lahore&')
    expect(rows[3]!.href).toContain('&cityIs=Lahore&cityIs=Islamabad&cityIs=none&cityIsMode=exclude&')
  })

  it('names sources as the leads list does, each in the next chart colour', () => {
    const rows = sourceRows(answer)

    expect(rows.map((row) => row.name)).toEqual(['Website', 'WhatsApp', 'Call', 'Walk-in', 'Facebook', 'Instagram'])
    expect(rows.map((row) => row.tone)).toEqual(['ocean', 'terracotta', 'navy', 'pine', 'ocean', 'terracotta'])
    expect(rows[2]!.href).toContain('&source=call&')
  })
})
