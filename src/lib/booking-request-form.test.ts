import { describe, expect, it } from 'vitest'

import { bookingRequestSchema, toBookingRequestBody } from './booking-request-form'

const TODAY = '2026-12-10'
const valid = { travelStartDate: '2026-12-24', travelEndDate: '', people: 2, notes: '' }
const errorsFor = (values: object) => {
  const result = bookingRequestSchema(TODAY).safeParse({ ...valid, ...values })
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('bookingRequestSchema (spec M5-05 AC-3)', () => {
  it('accepts a start today or later, no end, 1 to 50 people and no note', () => {
    expect(errorsFor({})).toEqual({})
    expect(errorsFor({ travelStartDate: TODAY, people: 1 })).toEqual({})
    expect(errorsFor({ travelEndDate: '2026-12-24', people: 50 })).toEqual({})
  })

  it('asks for a start date, today or later on the Pakistan calendar', () => {
    expect(errorsFor({ travelStartDate: '' })).toEqual({ travelStartDate: 'Choose a start date' })
    expect(errorsFor({ travelStartDate: '2026-12-09' })).toEqual({ travelStartDate: 'Choose today or a later date' })
  })

  it('keeps the end date on or after the start', () => {
    expect(errorsFor({ travelEndDate: '2026-12-23' })).toEqual({ travelEndDate: 'Choose the start date or later' })
  })

  it.each([0, 51, 2.5, Number.NaN])('refuses %s people', (people) => {
    expect(errorsFor({ people })).toEqual({ people: 'Enter 1 to 50 people' })
  })

  it('keeps the note to 1,000 characters', () => {
    expect(errorsFor({ notes: 'a'.repeat(1000) })).toEqual({})
    expect(errorsFor({ notes: 'a'.repeat(1001) })).toEqual({ notes: 'Keep the note to 1,000 characters' })
  })
})

describe('toBookingRequestBody (spec M5-05 AC-4)', () => {
  it('sends the item id for its kind and leaves out the empty end date and note', () => {
    expect(toBookingRequestBody({ kind: 'hotel', id: 'h1' }, valid)).toEqual({
      hotelId: 'h1',
      travelStartDate: '2026-12-24',
      people: 2,
    })
    expect(
      toBookingRequestBody(
        { kind: 'vehicle', id: 'v1' },
        { ...valid, travelEndDate: '2026-12-26', notes: '  Child seat, please. ' },
      ),
    ).toEqual({
      vehicleId: 'v1',
      travelStartDate: '2026-12-24',
      travelEndDate: '2026-12-26',
      people: 2,
      notes: 'Child seat, please.',
    })
    expect(toBookingRequestBody({ kind: 'trip', id: 't1' }, valid)).toMatchObject({ tripId: 't1' })
  })
})
