import type { components } from '@/lib/api/generated/schema'
import { KARIM_HOTEL } from './admin-hotels'
import { NARAN_TRIP } from './admin-trips'
import { vehicleRows } from './admin-vehicles'

type ItemBody = components['schemas']['QuotationItemInputDto']
type Line = components['schemas']['QuotationPricedLineDto']

const tripName = (id?: string) => (id === NARAN_TRIP.id ? NARAN_TRIP.title : 'A trip')
const roomName = (id?: string) => {
  const room = KARIM_HOTEL.roomTypes.find((type) => type.id === id)
  return `${KARIM_HOTEL.name} - ${room?.name ?? 'A room'}`
}
const vehicleName = (id?: string) => vehicleRows.find((row) => row.id === id)?.name ?? 'A vehicle'
const priced = (
  kind: Line['kind'],
  description: string,
  quantity: number,
  unitPrice: number,
  unitCost: number | null,
) => ({ kind, description, quantity, unitPrice, lineTotal: quantity * unitPrice, unitCost }) satisfies Line

/**
 * A stand-in for the API's pricing (API M4-02), only so the tests have answers: trips at PKR 45,000 a person (a child
 * price splits the line), Deluxe double at PKR 9,500 a night (cost 7,000), vehicles at PKR 18,000 a day (cost 14,000).
 */
function pricedLines(items: ItemBody[]): Line[] {
  return items.flatMap((line) => {
    if (line.kind === 'trip') {
      const name = tripName(line.tripId)
      const adults = line.adults ?? 1
      const children = line.children ?? 0
      const price = line.unitPrice ?? 45000
      if (line.childUnitPrice === undefined || children === 0)
        return [priced('trip', name, adults + children, price, null)]
      return [
        priced('trip', `${name} (adults)`, adults, price, null),
        priced('trip', `${name} (children)`, children, line.childUnitPrice, null),
      ]
    }
    if (line.kind === 'hotel')
      return [
        priced(
          'hotel',
          roomName(line.roomTypeId),
          (line.rooms ?? 1) * (line.nights ?? 1),
          line.unitPrice ?? 9500,
          7000,
        ),
      ]
    if (line.kind === 'vehicle')
      return [
        priced(
          'vehicle',
          vehicleName(line.vehicleId),
          (line.vehicles ?? 1) * (line.days ?? 1),
          line.unitPrice ?? 18000,
          14000,
        ),
      ]
    return [priced('extra', line.description ?? '', line.quantity ?? 1, line.unitPrice ?? 0, null)]
  })
}

/** The priced answer for a body; `withCost` adds the super admin's cost and margin (null when a line has no cost). */
export function previewOf(body: { discount?: number; items?: ItemBody[] }, withCost = false) {
  const items = pricedLines(body.items ?? [])
  const subtotal = items.reduce((sum, line) => sum + line.lineTotal, 0)
  const discount = body.discount ?? 0
  const total = subtotal - discount
  if (!withCost) return { subtotal, discount, total, items: items.map((line) => ({ ...line, unitCost: undefined })) }
  const knowsCost = items.every((line) => line.unitCost !== null)
  const costTotal = knowsCost ? items.reduce((sum, line) => sum + line.quantity * line.unitCost!, 0) : null
  return { subtotal, discount, total, costTotal, margin: costTotal === null ? null : total - costTotal, items }
}
