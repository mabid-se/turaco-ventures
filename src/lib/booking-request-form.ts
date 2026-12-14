import { z } from 'zod'

import type { BookingItem, BookingRequestBody } from '@/lib/booking-request'

// The booking dialog's form rules, apart from `@/lib/booking-request`, which listing pages load before any dialog
// opens: zod comes only with the form (spec M7-12 AC-1).

/**
 * The booking dialog's rules (spec M5-05 AC-3): a start today or later on the Pakistan calendar (`today`), an optional
 * end not before it, 1 to 50 people and a note up to 1,000 characters. Dates are `YYYY-MM-DD`, so text order is date
 * order.
 */
export const bookingRequestSchema = (today: string) =>
  z
    .object({
      travelStartDate: z
        .string()
        .min(1, 'Choose a start date')
        .refine((date) => !date || date >= today, 'Choose today or a later date'),
      travelEndDate: z.string(),
      people: z
        .number({ error: 'Enter 1 to 50 people' })
        .int('Enter 1 to 50 people')
        .min(1, 'Enter 1 to 50 people')
        .max(50, 'Enter 1 to 50 people'),
      notes: z.string().max(1000, 'Keep the note to 1,000 characters'),
    })
    .refine((values) => !values.travelEndDate || values.travelEndDate >= values.travelStartDate, {
      path: ['travelEndDate'],
      message: 'Choose the start date or later',
    })

export type BookingRequestValues = z.infer<ReturnType<typeof bookingRequestSchema>>

const ID_FIELD = { trip: 'tripId', hotel: 'hotelId', vehicle: 'vehicleId' } as const

/** The API body (spec M5-05 AC-4): the item's id under its kind, without an empty end date or note. */
export function toBookingRequestBody(
  item: Pick<BookingItem, 'kind' | 'id'>,
  values: BookingRequestValues,
): BookingRequestBody {
  const notes = values.notes.trim()
  return {
    [ID_FIELD[item.kind]]: item.id,
    travelStartDate: values.travelStartDate,
    ...(values.travelEndDate && { travelEndDate: values.travelEndDate }),
    people: values.people,
    ...(notes && { notes }),
  }
}
