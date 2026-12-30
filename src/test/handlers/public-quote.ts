import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'

type PublicQuote = components['schemas']['PublicQuoteDto']

/** A 43-character share token, as the API makes them (API M4-06 AC-2). */
export const SHARE_TOKEN = 'k3Jx9QpL2mN8vR5tY7wZ1aB4cD6eF0gH2iJ4kL6mN8o'

/** QT-2026-0014 for Hamza Iqbal, the `m4-05` sample (spec M4-06). */
export const publicQuote: PublicQuote = {
  number: 'QT-2026-0014',
  status: 'sent',
  type: 'trip',
  issuedOn: '2026-11-16',
  decidedOn: null,
  customerName: 'Hamza Iqbal',
  travelStartDate: '2026-12-04',
  validUntil: '2026-12-01',
  title: '5-Day Family Trip to Naran and Shogran',
  departureCity: 'Islamabad',
  adults: 2,
  children: 1,
  startsNightBefore: false,
  days: [
    {
      dayNumber: 1,
      date: '2026-12-04',
      title: 'Islamabad to Naran',
      details: 'We reach Naran by evening.\n- 7:00 AM: Pickup in Islamabad\n- 6:00 PM: Check in at Naran',
      meals: ['breakfast', 'dinner'],
      overnightPlace: 'Naran',
      travelTime: 'About 9 hours',
    },
    {
      dayNumber: 2,
      date: '2026-12-05',
      title: 'Naran to Shogran',
      details: '',
      meals: [],
      overnightPlace: null,
      travelTime: null,
    },
  ],
  inclusions: [
    { kind: 'included', text: 'Private Toyota Hiace with driver' },
    { kind: 'included', text: 'Breakfast every morning' },
    { kind: 'excluded', text: 'Lunch and snacks' },
  ],
  items: [
    { description: 'Naran, Kaghan & Babusar Top (adults)' },
    { description: 'Naran, Kaghan & Babusar Top (children)' },
    { description: 'Pine Park Shogran - Deluxe double' },
  ],
  total: 186_500,
  pricePerPerson: null,
  notes: 'Prices include driver, fuel and tolls.',
  welcome: 'Thank you for choosing Turaco Ventures. Here is the plan we have prepared for you.',
  closing: 'We look forward to travelling with you.\nTeam Turaco Ventures',
  terms: ['Prices are valid until the date shown; after it they may change.', 'Full terms are signed at the start.'],
}

/** An older quotation as the API sends it: its number as the title, no plan, the service names as included (AC-10). */
export const olderQuote: PublicQuote = {
  ...publicQuote,
  number: 'QT-2026-0001',
  title: 'Quotation QT-2026-0001',
  departureCity: null,
  adults: null,
  children: null,
  days: [],
  inclusions: publicQuote.items.map(({ description }) => ({ kind: 'included', text: description })),
}

/** The public quote route answering with this quote, or with an error status and no body. */
export const publicQuoteHandler = (answer: PublicQuote | number = publicQuote, onRequest?: () => void) =>
  http.get(apiUrl('/api/v1/public/quotes/:token'), () => {
    onRequest?.()
    if (typeof answer === 'number') return new HttpResponse(null, { status: answer })
    return HttpResponse.json(answer)
  })
