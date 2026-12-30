'use client'

import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { usePickedHotel } from '@/hooks/use-quotation-pickers'
import { formatPKR } from '@/lib/format/formatPKR'
import { personsLabel } from '@/lib/leads'
import { itemOf, SERVICE_LABELS, type ServiceInput } from '@/lib/quotation-builder'
import { wholeOf } from '@/lib/quotation-plan'
import { countLabel } from '@/lib/utils'

type HotelRow = QuotationBuilderState['pickers']['hotels'][number]

/** The hotel of a hotel service: picked, or (a saved draft line knows only its room type) found by the line's name. */
export function hotelIdOf(service: Pick<ServiceInput, 'hotelId' | 'label'>, hotels: readonly HotelRow[]) {
  if (service.hotelId || !service.label) return service.hotelId
  const longestFirst = [...hotels].sort((a, b) => b.name.length - a.name.length)
  return longestFirst.find((hotel) => service.label.startsWith(`${hotel.name} - `))?.id ?? ''
}

const counted = (value: string, word: string) => {
  const count = wholeOf(value)
  return count === undefined ? null : countLabel(count, word)
}

const times = (...parts: (string | null)[]) => parts.filter(Boolean).join(' × ') || null

/** "2 adults, 1 child", "2 rooms × 4 nights", "1 vehicle × 5 days" or "1 item". */
function detailOf(service: ServiceInput) {
  switch (service.kind) {
    case 'trip': {
      const adults = wholeOf(service.adults)
      return adults === undefined ? null : personsLabel(adults, wholeOf(service.children) ?? 0)
    }
    case 'hotel':
      return times(counted(service.rooms, 'room'), counted(service.nights, 'night'))
    case 'vehicle':
      return times(counted(service.vehicles, 'vehicle'), counted(service.days, 'day'))
    case 'extra':
      return counted(service.quantity, 'item')
  }
}

/**
 * A service's header (spec M4-03 AC-4 to AC-6, mockup design D): its name, the kind and counts, and its line totals
 * from the API, or "Not priced yet" while a choice is missing (Q3 A). A split trip shows its two line totals.
 */
export function useServiceSummary(builder: QuotationBuilderState, index: number) {
  const service = builder.values.services[index]
  const hotelId = service?.kind === 'hotel' ? hotelIdOf(service, builder.pickers.hotels) : ''
  const hotel = usePickedHotel(hotelId)
  if (!service) return { title: '', line: '', amount: '' }

  const { trips, hotels, vehicles } = builder.pickers
  const room = hotel?.roomTypes.find((type) => type.id === service.roomTypeId)?.name
  const names = {
    trip: trips.find((trip) => trip.id === service.tripId)?.title,
    hotel: [hotels.find((row) => row.id === hotelId)?.name ?? hotel?.name, room].filter(Boolean).join(' · '),
    vehicle: vehicles.find((vehicle) => vehicle.id === service.vehicleId)?.name,
    extra: service.description.trim(),
  }
  const label = SERVICE_LABELS[service.kind]
  const title = names[service.kind] || service.label || `New ${label.toLowerCase()}`
  const lines = builder.totals.linesByService[index] ?? []
  const amount = itemOf(service) ? lines.map((line) => formatPKR(line.lineTotal)).join(' + ') : 'Not priced yet'
  return { title, line: [label, detailOf(service)].filter(Boolean).join(' · '), amount }
}
