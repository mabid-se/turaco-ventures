import { describe, expect, it } from 'vitest'

import { leadItem } from '@/test/handlers/leads'
import { leadRequestLine } from './leads'

describe('leadRequestLine (spec M2-04 AC-3, Q3 A)', () => {
  const lead = leadItem({ trip: null })

  it('names the trip of a trip request', () => {
    expect(leadRequestLine(leadItem())).toBe('Trip · Naran, Kaghan & Babusar Top Tour')
  })

  it('uses the destination, else the typed destination, when there is no trip', () => {
    const hunza = { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Hunza', slug: 'hunza' }
    expect(leadRequestLine({ ...lead, requestType: 'hotel', destination: hunza, destinationText: 'Karimabad' })).toBe(
      'Hotel · Hunza',
    )
    expect(leadRequestLine({ ...lead, requestType: 'transport', destinationText: 'Skardu and Shigar' })).toBe(
      'Transport · Skardu and Shigar',
    )
  })

  it('shows the type alone without a place, and a contact form lead as Message', () => {
    expect(leadRequestLine({ ...lead, requestType: 'hotel' })).toBe('Hotel')
    expect(leadRequestLine({ ...lead, requestType: 'general' })).toBe('Message')
  })
})
