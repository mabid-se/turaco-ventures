import { describe, expect, it } from 'vitest'

import { itineraryKey, myBookingLink, myItineraryLink, myQuoteLink } from './account'

describe('account links (spec M9-02 AC-1)', () => {
  const booked = { quotationNumber: 'QT-2026-0019', trip: { slug: 'hunza' } }

  it('name a quotation, a request and a plan by their numbers', () => {
    expect(myQuoteLink({ number: 'QT-2026-0031' })).toBe('/account/quotes/QT-2026-0031')
    expect(myBookingLink({ number: 'BR-2026-0007' })).toBe('/account/bookings/BR-2026-0007')
    expect(itineraryKey(booked)).toBe('QT-2026-0019-hunza')
    expect(myItineraryLink(booked)).toBe('/account/itineraries?trip=QT-2026-0019-hunza')
  })
})
