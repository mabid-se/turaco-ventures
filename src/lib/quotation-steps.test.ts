import { describe, expect, it } from 'vitest'

import { serviceOfField, stepOfField, stepperFields, stepperStepOf, stepperSteps } from './quotation-steps'

const services = [{ kind: 'trip' as const }, { kind: 'hotel' as const }]

describe('builder steps (spec M4-03 AC-3, UI states)', () => {
  it('puts each field in its desktop step and service', () => {
    expect(stepOfField('validUntil')).toBe('details')
    expect(stepOfField('services.1.nights')).toBe('services')
    expect(stepOfField('notes')).toBe('discount')
    expect(serviceOfField('services.1.nights')).toBe(1)
    expect(serviceOfField('discount')).toBeNull()
  })

  it('gives the stepper one step a service, two for a trip, then discount and notes, then review', () => {
    expect(stepperSteps(services)).toEqual([
      { kind: 'details' },
      { kind: 'service', index: 0, part: 'who' },
      { kind: 'service', index: 0, part: 'price' },
      { kind: 'service', index: 1, part: 'all' },
      { kind: 'discount' },
      { kind: 'review' },
    ])
  })

  it('finds the stepper step of a field', () => {
    expect(stepperStepOf('type', services)).toBe(0)
    expect(stepperStepOf('services.0.adults', services)).toBe(1)
    expect(stepperStepOf('services.0.childUnitPrice', services)).toBe(2)
    expect(stepperStepOf('services.1.unitPrice', services)).toBe(3)
    expect(stepperStepOf('discount', services)).toBe(4)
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
    expect(stepperFields(steps[5]!, services)).toEqual([])
  })
})
