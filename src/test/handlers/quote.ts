import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import type { QuoteOptions } from '@/lib/quote-page'
import { apiUrl } from './api-url'
import { destinationList } from './destinations'
import { hotels, quoteRequestsUrl, vehicles } from './listings'
import { naranTrip, tripList } from './trips'

type ListTrip = components['schemas']['PublicTripListItemDto']
type QuoteRequest = components['schemas']['CreateQuoteRequestDto']

const place = (slug: string) => {
  const destination = destinationList.find((item) => item.slug === slug)!
  return { name: destination.name, slug, region: destination.region }
}

/**
 * The quote form's trips (spec M1-06): Naran (fixed dates, from Lahore), Swat (`both`) and Hunza (flexible, from
 * Gilgit, a city not in the list), each with a first destination from the destination fixtures.
 */
export const naranListTrip: ListTrip = {
  ...tripList[0]!,
  departureCities: ['Lahore'],
  primaryDestination: place('naran-kaghan-valley'),
}
export const swatListTrip: ListTrip = { ...tripList[2]!, durationDays: 2, primaryDestination: place('swat-valley') }
export const hunzaListTrip: ListTrip = {
  ...tripList[3]!,
  departureCities: ['Gilgit'],
  primaryDestination: place('hunza-valley'),
}

export const quoteOptions: QuoteOptions = {
  destinations: destinationList,
  trips: [naranListTrip, swatListTrip, hunzaListTrip],
  hotels,
  vehicles,
}

/** Naran's departures (AC-4): October 29th (free), November 5th (full), November 12th (free), November 19th (cancelled). */
export const naranDepartures = [
  ...naranTrip.departures,
  {
    ...naranTrip.departures[2]!,
    id: `${naranTrip.departures[2]!.id.slice(0, -2)}04`,
    startDate: '2026-11-19',
    status: 'cancelled' as const,
  },
]

const tripUrl = apiUrl('/api/v1/public/trips/:slug')

/** GET /public/trips/{slug} for the quote form: Naran with its departures, Swat with none, 404 for others. */
export const quoteTripHandler = http.get(tripUrl, ({ params }) => {
  if (params.slug === naranListTrip.slug)
    return HttpResponse.json({ data: { ...naranTrip, departures: naranDepartures } })
  if (params.slug === swatListTrip.slug) {
    return HttpResponse.json({ data: { ...naranTrip, slug: swatListTrip.slug, type: 'both', departures: [] } })
  }
  return HttpResponse.json({ statusCode: 404, message: 'Trip not found', errors: [] }, { status: 404 })
})
export const quoteTripErrorHandler = http.get(tripUrl, () =>
  HttpResponse.json({ statusCode: 503, message: 'Service unavailable', errors: [] }, { status: 503 }),
)

/** The API's 201 for a trip request with no hotel and no vehicle: the add-on note (API M1-05). */
export const quoteWithNoteHandler = (onBody?: (body: QuoteRequest) => void) =>
  http.post(quoteRequestsUrl, async ({ request }) => {
    const body = (await request.json()) as QuoteRequest
    onBody?.(body)
    const addOnNote =
      body.requestType === 'trip' && !body.hotels?.length && !body.vehicles?.length
        ? 'This request does not include hotels or vehicles; they are optional add-ons.'
        : undefined
    return HttpResponse.json(
      { data: { leadId: '0e1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4c', requestType: body.requestType, addOnNote } },
      { status: 201 },
    )
  })
