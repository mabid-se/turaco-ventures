import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { NARAN_TRIP, recorded } from './admin-trips'
import { page } from './staff'

type Schemas = components['schemas']
type Quotation = Schemas['QuotationDetailDto']
type QuotationRow = Schemas['QuotationListItemDto']

const CREATED = '2026-11-28T09:00:00.000Z'
export const ACCEPTED_QUOTATION_ID = '7f3e4d5c-6b7a-4c8d-8e9f-1a2b3c4d5e6f'

const quotationRow = (overrides: Partial<QuotationRow> & Pick<QuotationRow, 'id' | 'number'>): QuotationRow => ({
  lead: { id: 'l-sana', leadNumber: 'TV 2612.7', name: 'Sana Malik' },
  type: 'trip',
  status: 'accepted',
  total: 248000,
  validUntil: '2026-12-31',
  createdAt: CREATED,
  ...overrides,
})

/** `GET /admin/quotations?status=accepted`: the quotation picker. */
export const acceptedQuotationsHandler = () =>
  recorded('get', '/api/v1/admin/quotations', () =>
    HttpResponse.json(
      page([
        quotationRow({ id: ACCEPTED_QUOTATION_ID, number: 'QT-2026-0034' }),
        quotationRow({
          id: 'q-33',
          number: 'QT-2026-0033',
          type: 'custom',
          total: 156000,
          lead: { id: 'l-k', leadNumber: 'TV 2612.3', name: 'Kamran Javed' },
        }),
      ]),
    ),
  )

/** `GET /admin/quotations/:id`: QT-2026-0034 with a Naran trip line for 2 adults and 1 child, from May 6th, 2027. */
export const acceptedQuotationHandler = () =>
  recorded('get', '/api/v1/admin/quotations/:id', () =>
    HttpResponse.json({
      id: ACCEPTED_QUOTATION_ID,
      number: 'QT-2026-0034',
      status: 'accepted',
      type: 'trip',
      lead: { id: 'l-sana', leadNumber: 'TV 2612.7', name: 'Sana Malik', phone: '+923001234567' },
      travelStartDate: '2027-05-06',
      items: [
        {
          id: 'qi-1',
          kind: 'trip',
          position: 0,
          description: NARAN_TRIP.title,
          quantity: 3,
          unitPrice: 16500,
          lineTotal: 49500,
          choices: { kind: 'trip', tripId: NARAN_TRIP.id, adults: 2, children: 1 },
        },
      ],
    } as unknown as Quotation),
  )
