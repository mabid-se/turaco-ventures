import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, recorded } from './admin-trips'

type Card = components['schemas']['GoogleContactCardDto']

const PATH = '/api/v1/admin/leads/:id/google-contact'

export const notAddedCard: Card = { status: 'not_added', contact: null, differences: [], openUrl: null }
export const offCard: Card = { ...notAddedCard, status: 'off' }

/** The lead's person as saved in Google (API M9-03 AC-4). */
export const savedCard = (overrides: Partial<Card> = {}): Card => ({
  status: 'saved',
  contact: { name: 'Hamza Iqbal', phones: ['0301 4567890'], emails: ['hamza.iqbal@example.com'] },
  differences: [],
  openUrl: null,
  ...overrides,
})

/** `GET .../google-contact`: not set up unless a test says so, so other tests see no card. */
export const googleContactHandler = (answer: Answer = () => HttpResponse.json(offCard)) => recorded('get', PATH, answer)

export const addGoogleContactHandler = (answer: Answer = () => HttpResponse.json({ ...savedCard(), added: true })) =>
  recorded('post', PATH, answer)

export const updateGoogleContactHandler = (answer: Answer = () => HttpResponse.json(savedCard())) =>
  recorded('patch', PATH, answer)
