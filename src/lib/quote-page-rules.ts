import { z } from 'zod'

import { cityRule, contactDetailsShape, hasOtherCode, optionalText, OTHER_CODE_ISSUE } from '@/lib/contact-details'
import { isCount, itemIssues, otherCityIssues } from '@/lib/quote-form'
import { PRIVATE_DATES, type QuoteNeed, QUOTE_NEEDS, type QuotePageInput, SOMEWHERE_ELSE } from '@/lib/quote-page'

/*
  The quote form's rules (spec M1-06 AC-3 to AC-7, AC-10): only the chosen request's fields are checked. The hotel and
  transport rules are the M1-05 dialog's (itemIssues).
*/

type Field = keyof QuotePageInput
type Issue = [Field, string]

const DESTINATION_MISSING = 'Choose a destination, or "Somewhere else, or not sure yet"'

/** A departure is chosen: the start date is hidden and the departure is the date (Decision Q3). */
export const hasDeparture = (values: Pick<QuotePageInput, 'departure'>) =>
  values.departure !== '' && values.departure !== PRIVATE_DATES

function destinationIssues(values: QuotePageInput, allowTrip: boolean): Issue[] {
  const issues: Issue[] = []
  if (!values.destination && !(allowTrip && values.trip)) issues.push(['destination', DESTINATION_MISSING])
  if (values.destination === SOMEWHERE_ELSE && values.destinationText.trim().length > 200) {
    issues.push(['destinationText', 'Use at most 200 characters'])
  }
  return issues
}

function tripIssues(values: QuotePageInput, today: string): Issue[] {
  const issues = destinationIssues(values, true)
  const add = (isBad: boolean, field: Field, message: string) => isBad && issues.push([field, message])
  add(!values.tripDays.trim(), 'tripDays', 'Enter the number of days')
  add(Boolean(values.tripDays.trim()) && !isCount(values.tripDays, 1, 365), 'tripDays', 'Enter 1 to 365 days')
  const checksStart = !values.undecided && !hasDeparture(values) && Boolean(values.tripStart)
  add(checksStart && values.tripStart < today, 'tripStart', 'Choose a date from today on')
  issues.push(...(otherCityIssues(values.startCity, values.tripOtherCity, 'tripOtherCity') as Issue[]))
  add(!isCount(values.adults, 1), 'adults', 'Enter 1 or more adults')
  add(!isCount(values.childCount, 0), 'childCount', 'Enter 0 or more children')
  return issues
}

function needIssues(values: QuotePageInput, today: string): Issue[] {
  if (values.need === 'trip') return tripIssues(values, today)
  const item = itemIssues({ ...values, kind: values.need === 'hotel' ? 'hotel' : 'vehicle' }, today) as Issue[]
  if (values.need === 'hotel') return [...destinationIssues(values, false), ...item]
  return [...(values.vehicle ? [] : ([['vehicle', 'Choose a vehicle']] as Issue[])), ...item]
}

const text = z.string()

/** The whole form; Continue checks the step 1 fields of the chosen request only (stepOneFields). */
export const quotePageSchema = (today: string) =>
  z
    .object({
      need: z.enum(QUOTE_NEEDS),
      ...{ destination: text, destinationText: text, trip: text, departure: text, tripStart: text },
      ...{ undecided: z.boolean(), tripDays: text, category: text, startCity: text, tripOtherCity: text },
      ...{ addHotel: text, addVehicle: text, hotel: text, roomTypeId: text, rooms: text, checkIn: text },
      ...{ checkOut: text, vehicle: text, vehicles: text, pickup: text, otherCity: text, startDate: text },
      ...{ days: text, adults: text, childCount: text },
      city: cityRule,
      notes: optionalText(2000, 'Use at most 2,000 characters'),
      ...contactDetailsShape,
    })
    .refine(hasOtherCode, OTHER_CODE_ISSUE)
    .superRefine(
      (values, ctx) => {
        for (const [field, message] of needIssues(values, today))
          ctx.addIssue({ code: 'custom', path: [field], message })
      },
      { when: () => true },
    )

export type QuotePageValues = z.output<ReturnType<typeof quotePageSchema>>

const PEOPLE: Field[] = ['adults', 'childCount']

/** The fields "Continue" checks (AC-6): step 1 of the chosen request. */
export function stepOneFields(need: QuoteNeed): Field[] {
  if (need === 'hotel') {
    return ['destination', 'destinationText', 'hotel', 'roomTypeId', 'rooms', 'checkIn', 'checkOut', ...PEOPLE]
  }
  if (need === 'transport') return ['vehicle', 'vehicles', 'pickup', 'otherCity', 'startDate', 'days', ...PEOPLE]
  return [
    ...['destination', 'destinationText', 'trip', 'departure', 'tripStart', 'tripDays'],
    ...['category', 'startCity', 'tripOtherCity', 'addHotel', 'addVehicle'],
    ...PEOPLE,
  ] as Field[]
}

const COMMON: Record<string, Field> = {
  ...{ destinationId: 'destination', destinationText: 'destination', tripId: 'trip', departureId: 'departure' },
  ...{ travelEndDate: 'checkOut', category: 'category', adults: 'adults', children: 'childCount' },
  ...{
    'hotels.0.rooms': 'rooms',
    rooms: 'rooms',
    'hotels.0.roomTypeId': 'roomTypeId',
    'vehicles.0.vehicles': 'vehicles',
  },
  ...{ name: 'name', countryCode: 'phoneNumber', phoneNumber: 'phoneNumber', email: 'email', city: 'city' },
  ...{ notes: 'notes', turnstileToken: 'turnstileToken', website: 'turnstileToken' },
}

/** The form field that shows an API error (AC-10), by the chosen request; null for a field the form does not know. */
export function apiFieldTarget(apiField: string, values: Pick<QuotePageInput, 'need' | 'departure'>): Field | null {
  const isTrip = values.need === 'trip'
  const byNeed: Record<string, Field> = {
    travelStartDate: {
      trip: hasDeparture(values) ? 'departure' : 'tripStart',
      hotel: 'checkIn',
      transport: 'startDate',
    }[values.need] as Field,
    days: isTrip ? 'tripDays' : 'days',
    startCity: isTrip ? 'startCity' : 'pickup',
    'hotels.0.hotelId': isTrip ? 'addHotel' : 'hotel',
    'vehicles.0.vehicleId': isTrip ? 'addVehicle' : 'vehicle',
  }
  return byNeed[apiField] ?? COMMON[apiField] ?? null
}
