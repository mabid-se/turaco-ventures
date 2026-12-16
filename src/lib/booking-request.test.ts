import { describe, expect, it } from 'vitest'

import { tripBookingItem } from './booking-request'

describe('tripBookingItem (spec M1-08 AC-6)', () => {
  it('names every departure city in the trip line', () => {
    const item = tripBookingItem({
      id: 'trip-1',
      title: 'Naran, Kaghan & Babusar Top',
      duration: '3 days, 2 nights',
      departureCities: ['Lahore', 'Islamabad'],
      startingPrice: 16500,
    })

    expect(item).toEqual({
      kind: 'trip',
      id: 'trip-1',
      name: 'Naran, Kaghan & Babusar Top',
      line: '3 days, 2 nights · from Lahore or Islamabad · PKR 16,500 per person',
    })
  })
})
