import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { OTHER_CITY, PICKUP_CITIES, ROOM_TYPE_ANY } from '@/lib/constants'
import { cityRule, contactDetailsShape, optionalText, phoneOf } from '@/lib/contact-details'
import type { LeadSource } from '@/lib/leads'
import { splitPhone } from '@/lib/profile'
import { cityOf, isCount, otherCityIssues } from '@/lib/quote-form'
import { findDestination, findTrip, PRIVATE_DATES, type QuoteOptions, SOMEWHERE_ELSE } from '@/lib/quote-page'

/*
  The staff lead form (spec M4-02): Add lead and Edit details. Only name, phone, source and request type are needed
  (API M4-01 Q1 B); a request field keeps the website's rule and message, checked once it is filled or changed.
*/

type Schemas = components['schemas']
export type LeadBody = Schemas['CreateLeadDto']
type LeadDetail = Schemas['LeadDetailResponseDto']
export type LeadRequestType = LeadBody['requestType']

export const leadFormDefaults = () => ({
  requestType: 'trip' as LeadRequestType,
  ...{ name: '', country: 'pk', phoneNumber: '', email: '', city: '', profession: '' },
  ...{ preferredContact: 'whatsapp' as 'whatsapp' | 'call', source: '' as LeadSource | '', assignee: '' },
  ...{ destination: '', destinationText: '', trip: '', departure: '', startDate: '', endDate: '', days: '' },
  ...{ category: '', startCity: '', otherCity: '', addHotel: '', addVehicle: '' },
  ...{ hotel: '', roomTypeId: ROOM_TYPE_ANY, rooms: '1', vehicle: '', vehicles: '1' },
  ...{ adults: '1', children: '0', notes: '' },
})

export type LeadFormInput = ReturnType<typeof leadFormDefaults>
type Field = keyof LeadFormInput

function requestIssues(values: LeadFormInput, today: string): [string, string][] {
  const issues: [string, string][] = []
  const add = (isBad: boolean, field: Field, message: string) => isBad && issues.push([field, message])
  add(!isCount(values.days, 1, 365), 'days', 'Enter 1 to 365 days')
  add(!isCount(values.adults, 1), 'adults', 'Enter 1 or more adults')
  add(!isCount(values.children, 0), 'children', 'Enter 0 or more children')
  add(!isCount(values.rooms, 1), 'rooms', 'Enter 1 or more rooms')
  add(!isCount(values.vehicles, 1), 'vehicles', 'Enter 1 or more vehicles')
  add(values.startDate < today, 'startDate', 'Choose a date from today on')
  add(Boolean(values.endDate) && values.endDate <= values.startDate, 'endDate', 'Check-out must be after check-in')
  add(values.destinationText.trim().length > 200, 'destinationText', 'Use at most 200 characters')
  issues.push(...otherCityIssues(values.startCity, values.otherCity, 'otherCity'))
  return issues
}

/** A rule counts only for a field that is filled and differs from where the form started (spec M4-02 Assumptions). */
export const leadFormSchema = (today: string, initial: LeadFormInput) =>
  z
    .object({
      ...(Object.fromEntries(Object.keys(leadFormDefaults()).map((key) => [key, z.string()])) as Record<
        Field,
        z.ZodString
      >),
      name: z.string().trim().min(2, "Enter the customer's name").max(120, 'Use at most 120 characters'),
      phoneNumber: contactDetailsShape.phoneNumber,
      email: contactDetailsShape.email,
      preferredContact: contactDetailsShape.preferredContact,
      source: z.string().min(1, 'Choose where the lead came from'),
      city: cityRule,
      profession: optionalText(80, 'Use at most 80 characters'),
      notes: optionalText(2000, 'Use at most 2,000 characters'),
    })
    .superRefine((values, ctx) => {
      const form = values as unknown as LeadFormInput
      for (const [field, message] of requestIssues(form, today)) {
        const value = form[field as Field]
        const isOtherCity = field === 'otherCity' && form.startCity === OTHER_CITY
        if ((value === '' || value === initial[field as Field]) && !isOtherCity) continue
        ctx.addIssue({ code: 'custom', path: [field], message })
      }
    })

const count = (value: string) => (value.trim() ? Number(value) : undefined)
const text = (value: string) => value.trim() || undefined

function placeOf(values: LeadFormInput, options: QuoteOptions) {
  if (values.destination === SOMEWHERE_ELSE) return { destinationText: text(values.destinationText) }
  return { destinationId: findDestination(options, values.destination)?.id }
}

function requestOf(values: LeadFormInput, options: QuoteOptions): Partial<LeadBody> {
  const start = { travelStartDate: text(values.startDate) }
  const startCity = values.startCity ? cityOf(values.startCity, values.otherCity) : undefined
  if (values.requestType === 'general') {
    return { destinationText: text(values.destinationText), ...start, days: count(values.days) }
  }
  if (values.requestType === 'transport') {
    const vehicles = values.vehicle ? [{ vehicleId: values.vehicle, vehicles: count(values.vehicles) }] : undefined
    return { vehicles, startCity, ...start, days: count(values.days) }
  }
  if (values.requestType === 'hotel') {
    const roomTypeId = values.roomTypeId === ROOM_TYPE_ANY ? undefined : values.roomTypeId
    const hotels = values.hotel ? [{ hotelId: values.hotel, roomTypeId, rooms: count(values.rooms) }] : undefined
    const rooms = values.hotel ? undefined : count(values.rooms)
    return { ...placeOf(values, options), hotels, rooms, ...start, travelEndDate: text(values.endDate) }
  }
  const departureId = values.departure && values.departure !== PRIVATE_DATES ? values.departure : undefined
  return {
    ...placeOf(values, options),
    tripId: findTrip(options, values.trip)?.id,
    departureId,
    ...start,
    days: count(values.days),
    category: (text(values.category) as LeadBody['category']) ?? undefined,
    startCity,
    hotels: values.addHotel ? [{ hotelId: values.addHotel }] : undefined,
    vehicles: values.addVehicle ? [{ vehicleId: values.addVehicle }] : undefined,
  }
}

/** The `createLead` body (spec M4-02 AC-4): the four required fields, the people, and only what was filled. */
export function leadBodyOf(values: LeadFormInput, options: QuoteOptions): LeadBody {
  const body = {
    requestType: values.requestType,
    name: values.name.trim(),
    ...phoneOf(values),
    preferredContact: values.preferredContact,
    source: values.source as LeadBody['source'],
    adults: count(values.adults) ?? 1,
    children: count(values.children) ?? 0,
    email: text(values.email),
    city: text(values.city),
    profession: text(values.profession),
    notes: text(values.notes),
    ...requestOf(values, options),
  }
  return JSON.parse(JSON.stringify(body)) as LeadBody
}

/** What `updateLead` sends (spec M4-02 AC-8): the changed fields only, a cleared one as null (a list as []); both phone parts. */
export function changedLeadFields(before: LeadBody, after: LeadBody): Record<string, unknown> {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]) as Set<keyof LeadBody>
  const changed: Record<string, unknown> = {}
  for (const key of keys) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key]))
      changed[key] = after[key] ?? (Array.isArray(before[key]) ? [] : null)
  }
  if ('countryCode' in changed || 'phoneNumber' in changed) {
    Object.assign(changed, { countryCode: after.countryCode, phoneNumber: after.phoneNumber })
  }
  return changed
}

const API_FIELDS: Record<string, Field> = {
  ...{ assignedToId: 'assignee', countryCode: 'phoneNumber', destinationId: 'destination', tripId: 'trip' },
  ...{ departureId: 'departure', travelStartDate: 'startDate', travelEndDate: 'endDate', children: 'children' },
  ...{ 'hotels.0.hotelId': 'hotel', 'hotels.0.roomTypeId': 'roomTypeId', 'hotels.0.rooms': 'rooms' },
  ...{ 'vehicles.0.vehicleId': 'vehicle', 'vehicles.0.vehicles': 'vehicles' },
}

/** The form field that shows an API field error (spec M4-02 AC-6); null for one the form does not show. */
export function leadFieldOf(apiField: string): Field | null {
  if (apiField in API_FIELDS) return API_FIELDS[apiField]!
  return apiField in leadFormDefaults() ? (apiField as Field) : null
}

const listedCity = (city: string | null) => {
  if (!city) return { startCity: '', otherCity: '' }
  const isListed = PICKUP_CITIES.some((option) => option.value === city && city !== OTHER_CITY)
  return isListed ? { startCity: city, otherCity: '' } : { startCity: OTHER_CITY, otherCity: city }
}

/** Edit details starts from the lead (spec M4-02 AC-7); a trip's hotel and vehicle are its add-ons. */
export function leadFormValues(lead: LeadDetail, options: QuoteOptions): LeadFormInput {
  const hotel = lead.items.find((item) => item.kind === 'hotel')
  const vehicle = lead.items.find((item) => item.kind === 'vehicle')
  const isTrip = lead.requestType === 'trip'
  const listed = lead.destination && findDestination(options, lead.destination.slug)
  const typed = lead.destinationText ? SOMEWHERE_ELSE : ''
  const destination = listed ? lead.destination!.slug : typed
  const general = lead.requestType === 'general'
  return {
    ...leadFormDefaults(),
    requestType: lead.requestType,
    ...{ name: lead.name, ...splitPhone(lead.phone), email: lead.email ?? '', city: lead.city ?? '' },
    ...{ profession: lead.profession ?? '', preferredContact: lead.preferredContact, source: lead.source },
    ...{ destination: general ? '' : destination, destinationText: lead.destinationText ?? '' },
    ...{ trip: lead.trip?.slug ?? '', departure: lead.departure?.id ?? '', category: lead.category ?? '' },
    ...{ startDate: lead.travelStartDate ?? '', endDate: lead.travelEndDate ?? '', days: String(lead.days ?? '') },
    ...listedCity(lead.startCity),
    ...{ adults: String(lead.adults), children: String(lead.children), notes: lead.message ?? '' },
    ...(isTrip && { addHotel: hotel?.hotel?.id ?? '', addVehicle: vehicle?.vehicle?.id ?? '' }),
    ...(!isTrip && { hotel: hotel?.hotel?.id ?? '', roomTypeId: hotel?.roomType?.id ?? ROOM_TYPE_ANY }),
    ...(!isTrip && { rooms: String(hotel?.rooms ?? 1), vehicle: vehicle?.vehicle?.id ?? '' }),
    ...(!isTrip && { vehicles: String(vehicle?.vehicles ?? 1) }),
  }
}
