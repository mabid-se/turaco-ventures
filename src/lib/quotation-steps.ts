import type { BuilderField } from '@/lib/quotation-answers'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { type BuilderInput, type ServiceField, type ServiceInput, TYPE_LABELS } from '@/lib/quotation-builder'
import { wholeOf } from '@/lib/quotation-plan'
import { countLabel } from '@/lib/utils'

/*
  Where each builder field shows (spec M4-03 AC-3, UI states): from 1024 px four steps; below it a stepper with one
  step per service, two for a trip (who travels, then the price), the plan in three (spec M9-10 Q2 A),
  then "Discount and notes" and "Review".
*/

export type BuilderStep = 'details' | 'services' | 'plan' | 'discount'
export type PlanPart = 'people' | 'days' | 'included'

export type StepperStep =
  | { kind: 'details' }
  | { kind: 'service'; index: number; part: 'all' | 'who' | 'price' }
  | { kind: 'plan'; part: PlanPart }
  | { kind: 'discount' }
  | { kind: 'review' }

const PRICE_FIELDS: readonly ServiceField[] = ['unitPrice', 'childUnitPrice']
const SERVICE_FIELD = /^services\.(\d+)\.(\w+)$/

const PEOPLE_FIELDS = ['title', 'departureCity', 'adults', 'children'] as const satisfies readonly BuilderField[]

/** The part of the plan that holds a field, or null. */
function planPartOf(field: BuilderField): PlanPart | null {
  if (field.startsWith('days.')) return 'days'
  if (field.startsWith('included.') || field.startsWith('excluded.')) return 'included'
  return PEOPLE_FIELDS.some((name) => name === field) ? 'people' : null
}

/** The desktop step that holds a field. */
export function stepOfField(field: BuilderField): BuilderStep {
  if (field.startsWith('services.')) return 'services'
  if (planPartOf(field)) return 'plan'
  return field === 'discount' || field === 'notes' ? 'discount' : 'details'
}

/** The service a field belongs to, or null. */
export const serviceOfField = (field: BuilderField) => {
  const match = SERVICE_FIELD.exec(field)
  return match ? Number(match[1]) : null
}

/** The day a field belongs to, or null (spec M9-10 AC-7). */
export const dayOfField = (field: BuilderField) => (field.startsWith('days.') ? Number(field.split('.')[1]) : null)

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
  const plan = (['people', 'days', 'included'] as const).map((part) => ({ kind: 'plan' as const, part }))
  return [{ kind: 'details' }, ...perService, ...plan, { kind: 'discount' }, { kind: 'review' }]
}

const STAGE_NAMES: Record<StepperStep['kind'], string> = {
  details: 'Details',
  service: 'Services',
  plan: 'Plan',
  discount: 'Discount and notes',
  review: 'Review',
}

/** The circles above the steps, one a stage with its first step, and "Plan, 2 of 3" for the open step (M9-10). */
export function stepperProgress(steps: readonly StepperStep[], index: number) {
  const stages: { name: string; first: number }[] = []
  steps.forEach((step, first) => {
    const name = STAGE_NAMES[step.kind]
    if (stages.at(-1)?.name !== name) stages.push({ name, first })
  })
  const current = stages.findLastIndex((stage) => stage.first <= index)
  const { name, first } = stages[current]!
  const count = (stages[current + 1]?.first ?? steps.length) - first
  return { stages, current, label: count > 1 ? `${name}, ${index - first + 1} of ${count}` : name }
}

/** The stepper step that holds a field. */
export function stepperStepOf(field: BuilderField, services: readonly Pick<ServiceInput, 'kind'>[]): number {
  const steps = stepperSteps(services)
  const match = SERVICE_FIELD.exec(field)
  const part = planPartOf(field)
  if (part) return steps.findIndex((step) => step.kind === 'plan' && step.part === part)
  if (!match) {
    const kind = stepOfField(field) === 'discount' ? 'discount' : 'details'
    return steps.findIndex((step) => step.kind === kind)
  }
  const index = Number(match[1])
  const half = PRICE_FIELDS.includes(match[2] as ServiceField) ? 'price' : 'who'
  return steps.findIndex(
    (step) => step.kind === 'service' && step.index === index && (step.part === 'all' || step.part === half),
  )
}

const FIELDS_OF: Record<ServiceInput['kind'], ServiceField[]> = {
  trip: ['tripId', 'departureId', 'adults', 'children', 'unitPrice', 'childUnitPrice'],
  hotel: ['hotelId', 'roomTypeId', 'rooms', 'nights', 'unitPrice'],
  vehicle: ['vehicleId', 'vehicles', 'days', 'unitPrice'],
  extra: ['description', 'quantity', 'unitPrice'],
}

const PLAN_FIELDS = { people: [...PEOPLE_FIELDS], days: ['days'], included: ['included', 'excluded'] } as const

/** The fields a stepper step's "Next" checks first (mockup m4-03 phones); a list is checked as a whole. */
export function stepperFields(
  step: StepperStep,
  services: readonly Pick<ServiceInput, 'kind'>[],
): (BuilderField | 'days' | 'included' | 'excluded')[] {
  if (step.kind === 'details') return ['type', 'travelStartDate', 'validUntil']
  if (step.kind === 'plan') return [...PLAN_FIELDS[step.part]]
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

/** The closed steps' summaries (AC-3): "Trip · December 4th, 2026", "3 services · PKR 200,500", "Discount PKR 0". */
export const detailsSummary = (values: Pick<BuilderInput, 'type' | 'travelStartDate'>) =>
  [TYPE_LABELS[values.type], values.travelStartDate && formatCalendarDate(values.travelStartDate)]
    .filter(Boolean)
    .join(' · ')

export const servicesSummary = (count: number, subtotal: number | null) =>
  [countLabel(count, 'service'), subtotal !== null && formatPKR(subtotal)].filter(Boolean).join(' · ')

export const discountSummary = (discount: string) => `Discount ${formatPKR(wholeOf(discount) ?? 0)}`
