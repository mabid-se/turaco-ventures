import type { components } from '@/lib/api/generated/schema'
import type { ServiceField } from '@/lib/quotation-builder'
import type { DayInput, LineField } from '@/lib/quotation-plan'

/*
  The API's answers mapped back to the quotation builder (spec M4-03 AC-5 to AC-7, AC-10): priced lines to the services
  they came from, and field errors to the form fields that show them.
*/

type ItemBody = components['schemas']['QuotationItemInputDto']

const SPLIT = (item: ItemBody) => item.kind === 'trip' && item.childUnitPrice !== undefined && (item.children ?? 0) > 0

/** Preview lines by service (AC-5, AC-6): in the sent order, a trip with a child price and children has two. */
export function linesPerService<Line>(items: readonly ItemBody[], indexes: readonly number[], lines: readonly Line[]) {
  const byService: Record<number, Line[]> = {}
  let next = 0
  items.forEach((item, sent) => {
    const count = SPLIT(item) ? 2 : 1
    byService[indexes[sent]!] = lines.slice(next, next + count)
    next += count
  })
  return byService
}

/** A draft's saved lines by service (AC-10): a line without choices is the children line of the trip before it. */
export function savedLinesPerService<Line extends { choices: unknown }>(items: readonly Line[]) {
  const byService: Record<number, Line[]> = {}
  let service = -1
  for (const line of items) {
    if (line.choices) service += 1
    if (service >= 0) byService[service] = [...(byService[service] ?? []), line]
  }
  return byService
}

const DETAILS = [
  ...(['type', 'travelStartDate', 'validUntil', 'discount', 'notes'] as const),
  ...(['title', 'departureCity', 'adults', 'children'] as const),
]
const DAY_FIELDS = ['title', 'details', 'overnightPlace', 'travelTime'] as const satisfies readonly (keyof DayInput)[]
const LINE_FIELDS: readonly ServiceField[] = [
  ...['tripId', 'departureId', 'adults', 'children', 'childUnitPrice', 'roomTypeId', 'rooms', 'nights'],
  ...['vehicleId', 'vehicles', 'days', 'description', 'quantity', 'unitPrice'],
] as ServiceField[]
export type BuilderField =
  | (typeof DETAILS)[number]
  | `services.${number}.${ServiceField}`
  | `days.${number}.${(typeof DAY_FIELDS)[number]}`
  | LineField

/**
 * The form field that shows an API error (AC-7): `items.<n>` is the n-th sent service, its price by default;
 * `days.<n>` the n-th day, its title by default; `inclusions.<n>` the n-th sent line (spec M9-10 AC-7).
 */
export function builderFieldOf(
  apiField: string,
  indexes: readonly number[],
  lines: readonly LineField[] = [],
): BuilderField | null {
  const detail = DETAILS.find((field) => field === apiField)
  if (detail) return detail
  const day = /^days\.(\d+)(?:\.(\w+))?$/.exec(apiField)
  if (day) return `days.${Number(day[1])}.${DAY_FIELDS.find((field) => field === day[2]) ?? 'title'}`
  const line = /^inclusions\.(\d+)/.exec(apiField)
  if (line) return lines[Number(line[1])] ?? null
  const match = /^items\.(\d+)(?:\.(\w+))?$/.exec(apiField)
  const index = match ? indexes[Number(match[1])] : undefined
  if (!match || index === undefined) return null
  const field = LINE_FIELDS.find((field) => field === match[2]) ?? 'unitPrice'
  return `services.${index}.${field}`
}
