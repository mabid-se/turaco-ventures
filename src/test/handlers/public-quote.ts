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
  items: [
    { description: 'Naran, Kaghan & Babusar Top (adults)', quantity: 2, unitPrice: 45_000, lineTotal: 90_000 },
    { description: 'Naran, Kaghan & Babusar Top (children)', quantity: 1, unitPrice: 30_000, lineTotal: 30_000 },
    { description: 'Pine Park Shogran - Deluxe double', quantity: 4, unitPrice: 7_000, lineTotal: 28_000 },
  ],
  // Deliberately not the sum of the lines: the page must show the API's figures (AC-2).
  subtotal: 189_500,
  discount: 3_000,
  total: 186_500,
  notes: 'Prices include driver, fuel and tolls.',
  terms: ['Prices are valid until the date shown; after it they may change.', 'Full terms are signed at the start.'],
}

/** The public quote route answering with this quote, or with an error status and no body. */
export const publicQuoteHandler = (answer: PublicQuote | number = publicQuote, onRequest?: () => void) =>
  http.get(apiUrl('/api/v1/public/quotes/:token'), () => {
    onRequest?.()
    if (typeof answer === 'number') return new HttpResponse(null, { status: answer })
    return HttpResponse.json(answer)
  })
