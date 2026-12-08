import { z } from 'zod'

import type { BuilderField } from '@/lib/quotation-answers'
import { type ServiceField, type ServiceInput, type ServiceKind, wholeOf } from '@/lib/quotation-builder'

/*
  The checks before "Create quotation" and "Save draft" (spec M4-03 AC-9, AC-10): every service needs its choices,
  since the API prices every sent line. Caps on counts and prices are the API's (its messages show under the field).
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

export const builderSchema = z.object({
  type: z.enum(['trip', 'hotel', 'transport', 'custom']),
  travelStartDate: z.string(),
  validUntil: z.string(),
  discount: z.string().refine((value) => !isBadPrice(value), AT_LEAST_ZERO),
  notes: z.string().max(2000, 'Use at most 2,000 characters'),
  services: z.array(serviceSchema).min(1, 'Add a service'),
})

/** A service's fields in the order the builder shows them; prices come last in every kind. */
const SERVICE_ORDER: ServiceField[] = [
  ...['tripId', 'departureId', 'adults', 'children', 'hotelId', 'roomTypeId', 'rooms', 'nights'],
  ...['vehicleId', 'vehicles', 'days', 'description', 'quantity', 'unitPrice', 'childUnitPrice'],
] as ServiceField[]

/** The first marked field, in the builder's order: details, then each service, then discount and notes. */
export function firstErrorField(errors: Record<string, unknown>): BuilderField | null {
  for (const field of ['type', 'travelStartDate', 'validUntil'] as const) if (errors[field]) return field
  const services = errors.services
  if (Array.isArray(services)) {
    for (const [index, service] of services.entries()) {
      const field = SERVICE_ORDER.find((name) => (service as Record<string, unknown> | undefined)?.[name])
      if (field) return `services.${index}.${field}`
    }
  }
  for (const field of ['discount', 'notes'] as const) if (errors[field]) return field
  return null
}
