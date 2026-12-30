import { describe, expect, it } from 'vitest'

import { savedPlan, tripPlan } from '@/test/handlers/quotations'

import { dayFactsLine, detailBlocks, EMPTY_PLAN, hasPlanContent, planFromTrip, planSummary } from './quotation-plan'

describe('planFromTrip (spec M9-10 AC-2)', () => {
  it('gives the title, city, Day 0 choice, days and lists, and never the people', () => {
    expect(planFromTrip(tripPlan)).toEqual({
      title: tripPlan.title,
      departureCity: 'Lahore',
      startsNightBefore: true,
      days: [
        { title: 'Leave Lahore', details: '- 9:00 PM: Pickup', meals: [], overnightPlace: '', travelTime: '' },
        {
          title: 'Lahore to Naran',
          details: 'A long drive.',
          meals: ['breakfast', 'dinner'],
          overnightPlace: 'Naran',
          travelTime: 'About 12 hours',
        },
      ],
      included: ['Breakfast and dinner'],
      excluded: ['Boat rides'],
    })
  })
})

describe('hasPlanContent (spec M9-10 AC-3)', () => {
  it('counts what a copy would replace, not the people or empty lines', () => {
    expect(hasPlanContent({ ...EMPTY_PLAN, adults: '2', children: '1', included: [' '] })).toBe(false)
    expect(hasPlanContent({ ...EMPTY_PLAN, departureCity: 'Lahore' })).toBe(true)
    expect(hasPlanContent({ ...EMPTY_PLAN, excluded: ['Lunch'] })).toBe(true)
  })
})

describe('planSummary, the closed step (mockup m4-03)', () => {
  it('counts the days and lines, or names the title, or says there is no plan', () => {
    const day = { title: 'Drive', details: '', meals: [], overnightPlace: '', travelTime: '' }
    expect(planSummary({ ...EMPTY_PLAN, days: [day], included: ['a'], excluded: ['b', ''] })).toBe('1 day · 2 lines')
    expect(planSummary({ ...EMPTY_PLAN, title: 'Family trip' })).toBe('Family trip')
    expect(planSummary(EMPTY_PLAN)).toBe('No plan yet')
  })
})

describe('a day as people read it (spec M9-10 AC-4)', () => {
  it('turns lines starting with "- " into bullets, in place', () => {
    expect(detailBlocks('First.\n\n- Tea\n- Lunch\nLast.')).toEqual([
      { kind: 'text', lines: ['First.'] },
      { kind: 'bullets', lines: ['Tea', 'Lunch'] },
      { kind: 'text', lines: ['Last.'] },
    ])
    expect(detailBlocks('')).toEqual([])
  })

  it('reads the night, meals and travel time in one line', () => {
    expect(dayFactsLine(savedPlan.days[0]!)).toBe('Night in Naran · Dinner · About 9 hours')
    expect(dayFactsLine(savedPlan.days[1]!)).toBe('')
  })
})
