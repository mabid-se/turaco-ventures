import type { BuilderField } from '@/lib/quotation-answers'
import type { ServiceField, ServiceInput } from '@/lib/quotation-builder'

/*
  Where each builder field shows (spec M4-03 AC-3, UI states): from 1024 px three steps; below it a stepper with one
  step per service, two for a trip (who travels, then the price), then "Discount and notes" and "Review".
*/

export type BuilderStep = 'details' | 'services' | 'discount'

export type StepperStep =
  | { kind: 'details' }
  | { kind: 'service'; index: number; part: 'all' | 'who' | 'price' }
  | { kind: 'discount' }
  | { kind: 'review' }

const PRICE_FIELDS: readonly ServiceField[] = ['unitPrice', 'childUnitPrice']
const SERVICE_FIELD = /^services\.(\d+)\.(\w+)$/

/** The desktop step that holds a field. */
export function stepOfField(field: BuilderField): BuilderStep {
  if (field.startsWith('services.')) return 'services'
  return field === 'discount' || field === 'notes' ? 'discount' : 'details'
}

/** The service a field belongs to, or null. */
export const serviceOfField = (field: BuilderField) => {
  const match = SERVICE_FIELD.exec(field)
  return match ? Number(match[1]) : null
}

/** The stepper's steps for these services. */
export function stepperSteps(services: readonly Pick<ServiceInput, 'kind'>[]): StepperStep[] {
  const perService = services.flatMap((service, index): StepperStep[] =>
    service.kind === 'trip'
      ? [
          { kind: 'service', index, part: 'who' },
          { kind: 'service', index, part: 'price' },
        ]
      : [{ kind: 'service', index, part: 'all' }],
  )
  return [{ kind: 'details' }, ...perService, { kind: 'discount' }, { kind: 'review' }]
}

/** The stepper step that holds a field. */
export function stepperStepOf(field: BuilderField, services: readonly Pick<ServiceInput, 'kind'>[]): number {
  const steps = stepperSteps(services)
  const match = SERVICE_FIELD.exec(field)
  if (!match) {
    const kind = stepOfField(field) === 'discount' ? 'discount' : 'details'
    return steps.findIndex((step) => step.kind === kind)
  }
  const index = Number(match[1])
  const part = PRICE_FIELDS.includes(match[2] as ServiceField) ? 'price' : 'who'
  return steps.findIndex(
    (step) => step.kind === 'service' && step.index === index && (step.part === 'all' || step.part === part),
  )
}

const FIELDS_OF: Record<ServiceInput['kind'], ServiceField[]> = {
  trip: ['tripId', 'departureId', 'adults', 'children', 'unitPrice', 'childUnitPrice'],
  hotel: ['hotelId', 'roomTypeId', 'rooms', 'nights', 'unitPrice'],
  vehicle: ['vehicleId', 'vehicles', 'days', 'unitPrice'],
  extra: ['description', 'quantity', 'unitPrice'],
}

/** The fields a stepper step's "Next" checks first (mockup m4-03 phones). */
export function stepperFields(step: StepperStep, services: readonly Pick<ServiceInput, 'kind'>[]): BuilderField[] {
  if (step.kind === 'details') return ['type', 'travelStartDate', 'validUntil']
  if (step.kind === 'discount') return ['discount', 'notes']
  if (step.kind === 'review') return []
  const service = services[step.index]
  if (!service) return []
  const fields = FIELDS_OF[service.kind].filter((field) => {
    if (step.part === 'all') return true
    return PRICE_FIELDS.includes(field) === (step.part === 'price')
  })
  return fields.map((field) => `services.${step.index}.${field}` as const)
}
