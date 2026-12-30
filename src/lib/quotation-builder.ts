import type { StatusTone } from '@/app/_components/shared/StatusBadge'
import type { components } from '@/lib/api/generated/schema'
import { EMPTY_PLAN, newPlanBody, planChanges, planFromQuotation, type PlanInput, wholeOf } from '@/lib/quotation-plan'

/*
  The quotation builder (spec M4-03, mockup m4-03 design D): the form's values, the request bodies, and the API's
  answers mapped back to the services. Every price, line total and total comes from the API; nothing here adds up.
*/

type Schemas = components['schemas']
type Lead = Schemas['LeadDetailResponseDto']
export type QuotationDetail = Schemas['QuotationDetailDto']
export type QuotationBody = Schemas['CreateQuotationDto']
export type QuotationChanges = Schemas['UpdateQuotationDto']
export type QuotationPreview = Schemas['QuotationPreviewDto']
export type PricedLine = Schemas['QuotationPricedLineDto']
export type QuotationRow = Schemas['QuotationListItemDto']
type ItemBody = Schemas['QuotationItemInputDto']
export type QuotationType = QuotationBody['type']
export type ServiceKind = ItemBody['kind']
export type QuotationStatus = QuotationDetail['status']

/** The API takes 1 to 50 lines (API M4-03); "Add a service" turns off at 50 (Assumptions). */
export const MAX_SERVICES = 50

/** Type, as four cards (AC-4, mockup design D). */
export const QUOTATION_TYPES = [
  { value: 'trip', label: 'Trip', line: 'A group or private trip' },
  { value: 'hotel', label: 'Hotel', line: 'Rooms only' },
  { value: 'transport', label: 'Transport', line: 'A vehicle with a driver' },
  { value: 'custom', label: 'Custom', line: 'A mix of services' },
] as const satisfies readonly { value: QuotationType; label: string; line: string }[]

export const TYPE_LABELS = Object.fromEntries(QUOTATION_TYPES.map((type) => [type.value, type.label])) as Record<
  QuotationType,
  string
>

/** "Add a service" (AC-4): trips, hotels, transport and extras are all services. */
export const SERVICE_LABELS: Record<ServiceKind, string> = {
  trip: 'Trip',
  hotel: 'Hotel',
  vehicle: 'Transport',
  extra: 'Extra',
}

export const QUOTATION_STATUS_ITEMS: Record<QuotationStatus, { label: string; tone: StatusTone }> = {
  draft: { label: 'Draft', tone: 'secondary' },
  sent: { label: 'Sent', tone: 'info' },
  accepted: { label: 'Accepted', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'destructive' },
  expired: { label: 'Expired', tone: 'outline' },
}

/** The list's Status and Type chips (spec M4-11 AC-2), in the API's words for the URL. */
export const QUOTATION_CHIPS = { status: Object.keys(QUOTATION_STATUS_ITEMS), type: Object.keys(TYPE_LABELS) }

const SERVICE_TEXT = {
  /** A saved line's name: a draft's hotel line knows its room type but not its hotel (AC-10). */
  label: '',
  ...{ tripId: '', departureId: '', adults: '', children: '', childUnitPrice: '' },
  ...{ hotelId: '', roomTypeId: '', rooms: '', nights: '' },
  ...{ vehicleId: '', vehicles: '', days: '' },
  ...{ description: '', quantity: '' },
  /** A typed price ("Your price"); empty means the rate (AC-5). */
  unitPrice: '',
}

export type ServiceInput = typeof SERVICE_TEXT & { kind: ServiceKind }
export type ServiceField = keyof typeof SERVICE_TEXT

export type BuilderInput = PlanInput & {
  type: QuotationType
  travelStartDate: string
  validUntil: string
  discount: string
  notes: string
  services: ServiceInput[]
}

/** The counts a new service starts with. */
export type ServiceStart = { adults: string; children: string; nights: string; days: string }
export const DEFAULT_START: ServiceStart = { adults: '1', children: '0', nights: '1', days: '1' }

/** Q4 A: nights are the lead's days minus 1, vehicle days the lead's days; 1 when the lead has no days. */
export function serviceStartOf(lead: Pick<Lead, 'adults' | 'children' | 'days'>): ServiceStart {
  const days = lead.days ?? 1
  return {
    adults: String(lead.adults),
    children: String(lead.children),
    nights: String(Math.max(days - 1, 1)),
    days: String(days),
  }
}

export const newService = (kind: ServiceKind, start: ServiceStart = DEFAULT_START): ServiceInput => ({
  ...SERVICE_TEXT,
  kind,
  ...(kind === 'trip' && { adults: start.adults, children: start.children }),
  ...(kind === 'hotel' && { rooms: '1', nights: start.nights }),
  ...(kind === 'vehicle' && { vehicles: '1', days: start.days }),
  ...(kind === 'extra' && { quantity: '1' }),
})

const TYPE_OF_REQUEST: Record<Lead['requestType'], QuotationType> = {
  trip: 'trip',
  hotel: 'hotel',
  transport: 'transport',
  general: 'custom',
}

/**
 * A new quotation from its lead (AC-2): the trip, each chosen hotel and each chosen vehicle. A departure before `today`
 * is left empty (Assumptions). The plan starts empty but for the lead's people (spec M9-10 Q3 A, Q4 A).
 */
export function builderFromLead(lead: Lead, today = ''): BuilderInput {
  const start = serviceStartOf(lead)
  const departureId = lead.departure && lead.departure.startDate >= today ? lead.departure.id : ''
  const services = [
    ...(lead.trip ? [{ ...newService('trip', start), tripId: lead.trip.id, departureId }] : []),
    ...lead.items.flatMap((item) =>
      item.kind === 'hotel' && item.hotel
        ? [
            {
              ...newService('hotel', start),
              hotelId: item.hotel.id,
              roomTypeId: item.roomType?.id ?? '',
              rooms: String(item.rooms ?? 1),
            },
          ]
        : [],
    ),
    ...lead.items.flatMap((item) =>
      item.kind === 'vehicle' && item.vehicle
        ? [{ ...newService('vehicle', start), vehicleId: item.vehicle.id, vehicles: String(item.vehicles ?? 1) }]
        : [],
    ),
  ]
  const travelStartDate = lead.travelStartDate ?? lead.departure?.startDate ?? ''
  return {
    type: TYPE_OF_REQUEST[lead.requestType],
    ...{ travelStartDate, validUntil: '', discount: '', notes: '', services },
    ...{ ...EMPTY_PLAN, adults: start.adults, children: start.children },
  }
}

const text = (value: number | string | undefined) => (value === undefined ? '' : String(value))

/** A draft's saved lines as services (AC-10): the children line of a split trip belongs to its trip service. */
export function builderFromQuotation(quotation: QuotationDetail): BuilderInput {
  const services = quotation.items.flatMap(({ choices, description }) => {
    if (!choices) return []
    const { kind, ...rest } = choices
    const fields = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, text(value)]))
    return [{ ...SERVICE_TEXT, ...fields, kind, label: kind === 'extra' ? '' : description }]
  })
  return {
    type: quotation.type,
    travelStartDate: quotation.travelStartDate ?? '',
    validUntil: quotation.validUntil,
    discount: String(quotation.discount),
    notes: quotation.notes ?? '',
    services,
    ...planFromQuotation(quotation),
  }
}

/** The request line for a finished service, or null while a choice is missing (Q3 A). */
export function itemOf(service: ServiceInput): ItemBody | null {
  const count = (field: ServiceField) => wholeOf(service[field])
  const typed = (field: 'unitPrice' | 'childUnitPrice') => (count(field) === undefined ? {} : { [field]: count(field) })
  const [first, second] = {
    trip: [count('adults'), count('children')],
    hotel: [count('rooms'), count('nights')],
    vehicle: [count('vehicles'), count('days')],
    extra: [count('quantity'), count('unitPrice')],
  }[service.kind]
  if (first === undefined || second === undefined) return null
  if (service.kind === 'trip' && service.tripId) {
    const departure = service.departureId ? { departureId: service.departureId } : {}
    return {
      kind: 'trip',
      tripId: service.tripId,
      ...departure,
      adults: first,
      children: second,
      ...typed('childUnitPrice'),
      ...typed('unitPrice'),
    }
  }
  if (service.kind === 'hotel' && service.roomTypeId)
    return { kind: 'hotel', roomTypeId: service.roomTypeId, rooms: first, nights: second, ...typed('unitPrice') }
  if (service.kind === 'vehicle' && service.vehicleId)
    return { kind: 'vehicle', vehicleId: service.vehicleId, vehicles: first, days: second, ...typed('unitPrice') }
  const description = service.description.trim()
  if (service.kind === 'extra' && description) return { kind: 'extra', description, quantity: first, unitPrice: second }
  return null
}

/** The finished services as request lines, with each one's place in the form. */
export function pricedServices(services: readonly ServiceInput[]) {
  const finished = services.flatMap((service, index) => {
    const item = itemOf(service)
    return item ? [{ item, index }] : []
  })
  return { items: finished.map(({ item }) => item), indexes: finished.map(({ index }) => index) }
}

/** The preview body (AC-6): finished services only, dates and notes only when given. The plan has no price. */
export function previewBodyOf(values: BuilderInput, leadId: string): QuotationBody {
  return {
    leadId,
    type: values.type,
    ...(values.travelStartDate && { travelStartDate: values.travelStartDate }),
    ...(values.validUntil && { validUntil: values.validUntil }),
    discount: wholeOf(values.discount) ?? 0,
    ...(values.notes.trim() && { notes: values.notes.trim() }),
    items: pricedServices(values.services).items,
  }
}

/** The create body (AC-9), with the plan when one is written (spec M9-10 AC-1). */
export const quotationBodyOf = (values: BuilderInput, leadId: string): QuotationBody => ({
  ...previewBodyOf(values, leadId),
  ...newPlanBody(values),
})

/** The changes the totals depend on, or the API checks with them: everything but the plan (spec M9-10 AC-6). */
function pricedChangesOf(values: BuilderInput, initial: BuilderInput): QuotationChanges {
  const changes: QuotationChanges = {}
  if (values.type !== initial.type) changes.type = values.type
  if (values.travelStartDate !== initial.travelStartDate) changes.travelStartDate = values.travelStartDate || null
  if (values.validUntil !== initial.validUntil && values.validUntil) changes.validUntil = values.validUntil
  if (wholeOf(values.discount) !== wholeOf(initial.discount)) changes.discount = wholeOf(values.discount) ?? 0
  if (values.notes.trim() !== initial.notes.trim()) changes.notes = values.notes.trim() || null
  if (JSON.stringify(values.services) !== JSON.stringify(initial.services))
    changes.items = pricedServices(values.services).items
  return changes
}

/** "Save draft" (AC-10): only what changed; every service when one changed. */
export const changesOf = (values: BuilderInput, initial: BuilderInput): QuotationChanges => ({
  ...pricedChangesOf(values, initial),
  ...planChanges(values, initial),
})

/** False when only the plan changed: the saved totals stay and no price is looked up (spec M9-10 AC-6). */
export const isPriceChange = (values: BuilderInput, initial: BuilderInput) =>
  Object.keys(pricedChangesOf(values, initial)).length > 0
