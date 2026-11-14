import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { OTHER_CITY, ROOM_TYPE_ANY } from '@/lib/constants'
import { contactDetailsShape, hasOtherCode, optionalText, OTHER_CODE_ISSUE, phoneOf } from '@/lib/contact-details'
import type { schemas } from '@/types/schemas'

/*
  The quote dialog's rules and request body (spec M1-05 AC-7 to AC-9), apart from the hook that runs the dialog, so they
  are tested on their own. M1-06's quote form builds on the same pieces.
*/

/** What a form sends to `POST /public/quote-requests`; useQuoteRequest adds the submission key. */
export type QuoteRequestBody = Omit<components['schemas']['CreateQuoteRequestDto'], 'submissionKey'>

export type QuoteItem =
  | { kind: 'hotel'; hotel: z.infer<typeof schemas.PublicHotelListItemDto> }
  | { kind: 'vehicle'; vehicle: z.infer<typeof schemas.PublicVehicleListItemDto> }

export const isCount = (value: string, min: number, max = Number.POSITIVE_INFINITY) =>
  /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max

type ItemFields = Record<
  'kind' | 'rooms' | 'checkIn' | 'checkOut' | 'vehicles' | 'pickup' | 'otherCity' | 'startDate' | 'days',
  string
>

/** "Which city?" for "Other city" (spec M1-06 Decision Q5), as [field, message] for the given field name. */
export function otherCityIssues(city: string, typed: string, field: string): [string, string][] {
  if (city !== OTHER_CITY) return []
  if (!typed.trim()) return [[field, 'Enter your city']]
  return typed.trim().length > 120 ? [[field, 'Use at most 120 characters']] : []
}

/** The rules that depend on the item (spec M1-05 AC-7, AC-8), as [field, message]; dates are `YYYY-MM-DD`. */
export function itemIssues(
  values: ItemFields & { adults: string; childCount: string },
  today: string,
): [string, string][] {
  const issues: [string, string][] = []
  const add = (isBad: boolean, field: string, message: string) => isBad && issues.push([field, message])
  if (values.kind === 'hotel') {
    add(!isCount(values.rooms, 1), 'rooms', 'Enter 1 or more rooms')
    add(!values.checkIn, 'checkIn', 'Choose a check-in date')
    add(Boolean(values.checkIn) && values.checkIn < today, 'checkIn', 'Choose a date from today on')
    add(!values.checkOut, 'checkOut', 'Choose a check-out date')
    add(
      Boolean(values.checkIn && values.checkOut) && values.checkOut <= values.checkIn,
      'checkOut',
      'Check-out must be after check-in',
    )
  } else {
    add(!isCount(values.vehicles, 1), 'vehicles', 'Enter 1 or more vehicles')
    issues.push(...otherCityIssues(values.pickup, values.otherCity, 'otherCity'))
    add(!values.startDate, 'startDate', 'Choose a start date')
    add(Boolean(values.startDate) && values.startDate < today, 'startDate', 'Choose a date from today on')
    add(!isCount(values.days, 1, 365), 'days', 'Enter 1 to 365 days')
  }
  add(!isCount(values.adults, 1), 'adults', 'Enter 1 or more adults')
  add(!isCount(values.childCount, 0), 'childCount', 'Enter 0 or more children')
  return issues
}

/** The quote dialog's rules (spec M1-05 AC-7 to AC-9); every problem shows at once, the contact details included. */
export const quoteFormSchema = (today: string) =>
  z
    .object({
      kind: z.enum(['hotel', 'vehicle']),
      ...{ roomTypeId: z.string(), rooms: z.string(), checkIn: z.string(), checkOut: z.string() },
      ...{ vehicles: z.string(), pickup: z.string(), otherCity: z.string(), startDate: z.string(), days: z.string() },
      // `childCount`, not `children`: a control named `children` replaces form.children in the browser (M1-05).
      ...{ adults: z.string(), childCount: z.string() },
      notes: optionalText(2000, 'Use at most 2,000 characters'),
      ...contactDetailsShape,
    })
    .refine(hasOtherCode, OTHER_CODE_ISSUE)
    .superRefine(
      (values, ctx) => {
        for (const [field, message] of itemIssues(values, today))
          ctx.addIssue({ code: 'custom', path: [field], message })
      },
      { when: () => true },
    )

export type QuoteFormInput = z.input<ReturnType<typeof quoteFormSchema>>
export type QuoteFormValues = z.output<ReturnType<typeof quoteFormSchema>>

/** The listed city, or the typed one for "Other city" (spec M1-06 Decision Q5). */
export const cityOf = (city: string, typed: string) => (city === OTHER_CITY ? typed.trim() : city)

/** The request body (spec M1-05 AC-9); optional fields only when filled, no room type for "Let us choose". */
export function toQuoteRequest(values: QuoteFormValues, item: QuoteItem): QuoteRequestBody {
  const { email, notes } = values
  const visitor = {
    adults: Number(values.adults),
    children: Number(values.childCount),
    name: values.name,
    ...phoneOf(values),
    preferredContact: values.preferredContact,
    turnstileToken: values.turnstileToken,
    website: values.website,
    ...(email && { email }),
    ...(notes && { notes }),
  }
  if (item.kind === 'hotel') {
    const roomTypeId = values.roomTypeId === ROOM_TYPE_ANY ? null : values.roomTypeId
    return {
      requestType: 'hotel',
      destinationId: item.hotel.destination.id,
      hotels: [{ hotelId: item.hotel.id, rooms: Number(values.rooms), ...(roomTypeId && { roomTypeId }) }],
      travelStartDate: values.checkIn,
      travelEndDate: values.checkOut,
      ...visitor,
    }
  }
  return {
    requestType: 'transport',
    vehicles: [{ vehicleId: item.vehicle.id, vehicles: Number(values.vehicles) }],
    startCity: cityOf(values.pickup, values.otherCity),
    travelStartDate: values.startDate,
    days: Number(values.days),
    ...visitor,
  }
}
