import { z } from 'zod'

import type { BuilderField } from '@/lib/quotation-answers'
import { type ServiceField, type ServiceInput, type ServiceKind } from '@/lib/quotation-builder'
import { type DayInput, wholeOf } from '@/lib/quotation-plan'

/*
  The checks before "Create quotation" and "Save draft" (spec M4-03 AC-9, AC-10): every service needs its choices,
  since the API prices every sent line. A plan field is optional, within its limit (spec M9-10 Form rules). Caps on counts and prices are the API's (its messages show under the field).
*/

const AT_LEAST_ONE = 'Use a whole number of 1 or more'
const AT_LEAST_ZERO = 'Use a whole number of 0 or more'

const COUNTS: Record<ServiceKind, ServiceField[]> = {
  trip: ['adults'],
  hotel: ['rooms', 'nights'],
  vehicle: ['vehicles', 'days'],
  extra: ['quantity'],
}

const isAtLeast = (value: string, min: number) => (wholeOf(value) ?? -1) >= min
const isBadPrice = (value: string) => value.trim() !== '' && wholeOf(value) === undefined

function serviceIssues(service: ServiceInput): [ServiceField, string][] {
  const issues: [ServiceField, string][] = []
  const add = (isBad: boolean, field: ServiceField, message: string) => {
    if (isBad) issues.push([field, message])
  }
  const { kind } = service
  const description = service.description.trim()
  add(kind === 'trip' && !service.tripId, 'tripId', 'Choose a trip')
  add(kind === 'hotel' && !service.roomTypeId && !service.hotelId && !service.label, 'hotelId', 'Choose a hotel')
  add(kind === 'hotel' && !service.roomTypeId && Boolean(service.hotelId), 'roomTypeId', 'Choose a room type')
  add(kind === 'vehicle' && !service.vehicleId, 'vehicleId', 'Choose a vehicle')
  add(kind === 'extra' && !description, 'description', 'Enter a description')
  add(kind === 'extra' && description.length > 200, 'description', 'Use at most 200 characters')
  for (const field of COUNTS[kind]) add(!isAtLeast(service[field], 1), field, AT_LEAST_ONE)
  add(kind === 'trip' && !isAtLeast(service.children, 0), 'children', AT_LEAST_ZERO)
  add(kind === 'extra' && !service.unitPrice.trim(), 'unitPrice', 'Enter a price')
  add(isBadPrice(service.unitPrice), 'unitPrice', AT_LEAST_ZERO)
  add(isBadPrice(service.childUnitPrice), 'childUnitPrice', AT_LEAST_ZERO)
  return issues
}

const serviceSchema = z.custom<ServiceInput>().superRefine((service, ctx) => {
  for (const [field, message] of serviceIssues(service)) ctx.addIssue({ code: 'custom', path: [field], message })
})

const upTo = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max.toLocaleString('en-US')} characters or fewer`)
const MAX_PEOPLE = 1000
const people = (min: number) =>
  z
    .string()
    .refine(
      (value) => !value.trim() || (isAtLeast(value, min) && wholeOf(value)! <= MAX_PEOPLE),
      `Use a whole number from ${min} to 1,000`,
    )

const plan = {
  title: upTo(120),
  departureCity: upTo(80),
  adults: people(1),
  children: people(0),
  startsNightBefore: z.boolean(),
  days: z.array(
    z.object({
      title: upTo(120).min(1, "Enter the day's title"),
      details: upTo(8000),
      meals: z.array(z.enum(['breakfast', 'lunch', 'dinner'])),
      overnightPlace: upTo(80),
      travelTime: upTo(80),
    }),
  ),
  included: z.array(upTo(200)),
  excluded: z.array(upTo(200)),
}

const fields = z.object({
  type: z.enum(['trip', 'hotel', 'transport', 'custom']),
  travelStartDate: z.string(),
  validUntil: z.string(),
  discount: z.string().refine((value) => !isBadPrice(value), AT_LEAST_ZERO),
  notes: z.string().max(2000, 'Use at most 2,000 characters'),
  services: z.array(serviceSchema).min(1, 'Add a service'),
  ...plan,
})

export const builderSchema = fields.superRefine((values, ctx) => {
  if (!values.adults.trim() && (wholeOf(values.children) ?? 0) > 0)
    ctx.addIssue({ code: 'custom', path: ['adults'], message: 'Enter the adults too' })
})

/** A service's fields in the order the builder shows them; prices come last in every kind. */
const SERVICE_ORDER: ServiceField[] = [
  ...['tripId', 'departureId', 'adults', 'children', 'hotelId', 'roomTypeId', 'rooms', 'nights'],
  ...['vehicleId', 'vehicles', 'days', 'description', 'quantity', 'unitPrice', 'childUnitPrice'],
] as ServiceField[]

const DAY_ORDER = ['title', 'details', 'overnightPlace', 'travelTime'] as const satisfies readonly (keyof DayInput)[]

/** The first marked field of the plan (spec M9-10 AC-7): the people, then each day, then the two lists. */
function firstPlanError(errors: Record<string, unknown>): BuilderField | null {
  for (const field of ['title', 'departureCity', 'adults', 'children'] as const) if (errors[field]) return field
  if (Array.isArray(errors.days)) {
    for (const [index, day] of errors.days.entries()) {
      const field = DAY_ORDER.find((name) => (day as Record<string, unknown> | undefined)?.[name])
      if (field) return `days.${index}.${field}`
    }
  }
  for (const list of ['included', 'excluded'] as const) {
    const lines = errors[list]
    const index = Array.isArray(lines) ? lines.findIndex(Boolean) : -1
    if (index >= 0) return `${list}.${index}`
  }
  return null
}

/** The first marked field, in the builder's order: details, each service, the plan, then discount and notes. */
export function firstErrorField(errors: Record<string, unknown>): BuilderField | null {
  for (const field of ['type', 'travelStartDate', 'validUntil'] as const) if (errors[field]) return field
  const services = errors.services
  if (Array.isArray(services)) {
    for (const [index, service] of services.entries()) {
      const field = SERVICE_ORDER.find((name) => (service as Record<string, unknown> | undefined)?.[name])
      if (field) return `services.${index}.${field}`
    }
  }
  const inPlan = firstPlanError(errors)
  if (inPlan) return inPlan
  for (const field of ['discount', 'notes'] as const) if (errors[field]) return field
  return null
}
