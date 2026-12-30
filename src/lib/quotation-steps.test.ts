import { describe, expect, it } from 'vitest'

import {
  dayOfField,
  serviceOfField,
  stepOfField,
  stepperFields,
  stepperProgress,
  stepperStepOf,
  stepperSteps,
} from './quotation-steps'

const services = [{ kind: 'trip' as const }, { kind: 'hotel' as const }]

describe('builder steps (spec M4-03 AC-3, UI states)', () => {
  it('puts each field in its desktop step and service', () => {
    expect(stepOfField('validUntil')).toBe('details')
    expect(stepOfField('services.1.nights')).toBe('services')
    expect(stepOfField('notes')).toBe('discount')
    expect(stepOfField('days.0.title')).toBe('plan')
    expect(stepOfField('departureCity')).toBe('plan')
    expect(dayOfField('days.2.title')).toBe(2)
    expect(dayOfField('title')).toBeNull()
    expect(serviceOfField('services.1.nights')).toBe(1)
    expect(serviceOfField('discount')).toBeNull()
  })

  it('gives the stepper one step a service, two for a trip, then the three plan steps, discount and notes, and review', () => {
    expect(stepperSteps(services)).toEqual([
      { kind: 'details' },
      { kind: 'service', index: 0, part: 'who' },
      { kind: 'service', index: 0, part: 'price' },
      { kind: 'service', index: 1, part: 'all' },
      { kind: 'plan', part: 'people' },
      { kind: 'plan', part: 'days' },
      { kind: 'plan', part: 'included' },
      { kind: 'discount' },
      { kind: 'review' },
    ])
  })

  it('finds the stepper step of a field', () => {
    expect(stepperStepOf('type', services)).toBe(0)
    expect(stepperStepOf('services.0.adults', services)).toBe(1)
    expect(stepperStepOf('services.0.childUnitPrice', services)).toBe(2)
    expect(stepperStepOf('services.1.unitPrice', services)).toBe(3)
    expect(stepperStepOf('adults', services)).toBe(4)
    expect(stepperStepOf('days.3.title', services)).toBe(5)
    expect(stepperStepOf('excluded.0', services)).toBe(6)
    expect(stepperStepOf('discount', services)).toBe(7)
  })

  it("lists the fields a step's Next checks", () => {
    const steps = stepperSteps(services)

    expect(stepperFields(steps[1]!, services)).toEqual([
      'services.0.tripId',
      'services.0.departureId',
      'services.0.adults',
      'services.0.children',
    ])
    expect(stepperFields(steps[2]!, services)).toEqual(['services.0.unitPrice', 'services.0.childUnitPrice'])
    expect(stepperFields(steps[3]!, services)).toEqual([
      'services.1.hotelId',
      'services.1.roomTypeId',
      'services.1.rooms',
      'services.1.nights',
      'services.1.unitPrice',
    ])
    expect(stepperFields(steps[4]!, services)).toEqual(['title', 'departureCity', 'adults', 'children'])
    expect(stepperFields(steps[5]!, services)).toEqual(['days'])
    expect(stepperFields(steps[6]!, services)).toEqual(['included', 'excluded'])
    expect(stepperFields(steps[8]!, services)).toEqual([])
  })
  it('counts inside the stage: five circles, and "Plan, 2 of 3" (spec M9-10, owner December 30th, 2026)', () => {
    const steps = stepperSteps(services)

    expect(stepperProgress(steps, 0)).toMatchObject({ current: 0, label: 'Details' })
    expect(stepperProgress(steps, 3)).toMatchObject({ current: 1, label: 'Services, 3 of 3' })
    expect(stepperProgress(steps, 5)).toMatchObject({ current: 2, label: 'Plan, 2 of 3' })
    expect(stepperProgress(steps, 8).stages).toEqual([
      { name: 'Details', first: 0 },
      { name: 'Services', first: 1 },
      { name: 'Plan', first: 4 },
      { name: 'Discount and notes', first: 7 },
      { name: 'Review', first: 8 },
    ])
  })
})
