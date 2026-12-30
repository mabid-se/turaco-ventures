import { describe, expect, it } from 'vitest'

import { leadItem } from '@/test/handlers/leads'
import {
  displayPhone,
  FINISHED_LEAD_STATUSES,
  isQuickQuote,
  LEAD_SOURCE_LABELS,
  leadCategoryLabel,
  leadPartyLine,
  leadPlace,
  leadRequestLine,
  OPEN_LEAD_STATUSES,
  personsLabel,
  whatsappLinkOf,
} from './leads'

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

describe('lead status groups (spec M2-05 UI states, API M2-13 Q2 A)', () => {
  it('counts No response as open and splits the nine statuses in two', () => {
    expect(OPEN_LEAD_STATUSES).toEqual(['new', 'in_discussion', 'quoted', 'postponed', 'no_response'])
    expect(FINISHED_LEAD_STATUSES).toEqual(['confirmed', 'not_interested', 'cancelled', 'invalid'])
  })
})

describe('lead lines for the inbox (spec M2-05 UI states)', () => {
  const lead = leadItem({ trip: null })

  it('labels every source', () => {
    expect(Object.values(LEAD_SOURCE_LABELS)).toEqual([
      'Website',
      'WhatsApp',
      'Call',
      'Walk-in',
      'Facebook',
      'Instagram',
    ])
  })

  it('names the place: the trip, else the destination, else the typed place, else the contact form', () => {
    expect(leadPlace(leadItem())).toBe('Naran, Kaghan & Babusar Top Tour')
    expect(leadPlace({ ...lead, destinationText: 'Skardu' })).toBe('Skardu')
    expect(leadPlace({ ...lead, requestType: 'general' })).toBe('Contact form message')
    expect(leadPlace({ ...lead, requestType: 'hotel' })).toBe('Place not given')
  })

  it('writes the people in plain words', () => {
    expect(personsLabel(2, 1)).toBe('2 adults, 1 child')
    expect(personsLabel(1, 0)).toBe('1 adult')
    expect(personsLabel(2, 1, ' + ')).toBe('2 adults + 1 child')
    expect(personsLabel(3, 2)).toBe('3 adults, 2 children')
  })

  it('puts the request type before the people', () => {
    expect(leadPartyLine(leadItem({ adults: 2, children: 1 }))).toBe('Trip · 2 adults, 1 child')
    expect(leadPartyLine({ ...lead, requestType: 'general', adults: 1 })).toBe('Message · 1 adult')
  })

  it('labels the trip category for the detail badge', () => {
    expect(leadCategoryLabel('families')).toBe('Families')
    expect(leadCategoryLabel('custom')).toBe('Custom trip')
  })
})

describe('phone numbers (spec M2-05 UI states, AC-10)', () => {
  it('shows a Pakistani number in groups, any other as the API gives it', () => {
    expect(displayPhone('+923001234567')).toBe('+92 300 1234567')
    expect(displayPhone('+447700900123')).toBe('+447700900123')
  })

  it('links a number to WhatsApp', () => {
    expect(whatsappLinkOf('+923014567890')).toBe('https://wa.me/923014567890')
  })

  it('opens the chat with a message, line breaks and emoji kept (spec M4-05 AC-6)', () => {
    expect(whatsappLinkOf('+92 301 4567890', 'Total: *PKR 186,500*\n📍 Naran & Kaghan')).toBe(
      'https://wa.me/923014567890?text=Total%3A%20*PKR%20186%2C500*%0A%F0%9F%93%8D%20Naran%20%26%20Kaghan',
    )
  })
})

describe('isQuickQuote (spec M4-07 AC-10)', () => {
  it('marks a website trip, hotel or transport request only', () => {
    expect(isQuickQuote(leadItem())).toBe(true)
    expect(isQuickQuote(leadItem({ requestType: 'hotel' }))).toBe(true)
    expect(isQuickQuote(leadItem({ requestType: 'transport' }))).toBe(true)
    expect(isQuickQuote(leadItem({ requestType: 'general' }))).toBe(false)
    expect(isQuickQuote(leadItem({ source: 'call' }))).toBe(false)
  })
})
