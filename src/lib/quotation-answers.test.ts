import { describe, expect, it } from 'vitest'

import { draftQuotation } from '@/test/handlers/quotations'

import { builderFieldOf, linesPerService, savedLinesPerService } from './quotation-answers'

describe('linesPerService and savedLinesPerService (spec M4-03 AC-5, AC-6, AC-10)', () => {
  const line = (description: string) => ({
    kind: 'hotel' as const,
    description,
    quantity: 1,
    unitPrice: 1,
    lineTotal: 1,
  })

  it('gives each sent service its line, and a split trip its two lines', () => {
    const items = [
      { kind: 'trip' as const, tripId: 't', adults: 2, children: 1, childUnitPrice: 30000 },
      { kind: 'hotel' as const, roomTypeId: 'rt', rooms: 1, nights: 1 },
    ]
    const lines = [line('Trip (adults)'), line('Trip (children)'), line('Hotel')]

    expect(linesPerService(items, [0, 2], lines)).toEqual({
      0: [line('Trip (adults)'), line('Trip (children)')],
      2: [line('Hotel')],
    })
  })

  it('joins a saved children line to the trip before it', () => {
    const saved = savedLinesPerService(draftQuotation().items)

    expect(Object.keys(saved)).toEqual(['0', '1', '2'])
    expect(saved[0]!.map((item) => item.description)).toEqual([
      'Naran, Kaghan & Babusar Top (adults)',
      'Naran, Kaghan & Babusar Top (children)',
    ])
  })
})

describe('builderFieldOf (spec M4-03 AC-7, Error behavior)', () => {
  it('maps the details, a line and a line field to the form, by the sent order', () => {
    expect(builderFieldOf('discount', [0])).toBe('discount')
    expect(builderFieldOf('validUntil', [0])).toBe('validUntil')
    expect(builderFieldOf('items.1', [0, 3])).toBe('services.3.unitPrice')
    expect(builderFieldOf('items.0.roomTypeId', [2])).toBe('services.2.roomTypeId')
    expect(builderFieldOf('items.0.somethingElse', [2])).toBe('services.2.unitPrice')
  })

  it('knows nothing of an unknown field or a line that was not sent', () => {
    expect(builderFieldOf('leadId', [0])).toBeNull()
    expect(builderFieldOf('items.4', [0])).toBeNull()
  })
})

describe('builderFieldOf, the plan (spec M9-10 AC-7)', () => {
  it('maps the plan fields, a day and a sent line to the form', () => {
    const lines = ['included.0', 'included.2', 'excluded.1'] as const

    expect(builderFieldOf('departureCity', [])).toBe('departureCity')
    expect(builderFieldOf('days.2.travelTime', [])).toBe('days.2.travelTime')
    expect(builderFieldOf('days.2', [])).toBe('days.2.title')
    expect(builderFieldOf('days.2.meals', [])).toBe('days.2.title')
    expect(builderFieldOf('inclusions.1.text', [], lines)).toBe('included.2')
    expect(builderFieldOf('inclusions.2', [], lines)).toBe('excluded.1')
    expect(builderFieldOf('inclusions.9', [], lines)).toBeNull()
  })
})
