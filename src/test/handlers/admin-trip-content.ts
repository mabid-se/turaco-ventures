import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'

import { type Answer, day, departure, NARAN_TRIP, recorded } from './admin-trips'

// The trip page's itinerary, inclusions and departure saves (spec M3-07).

type Day = components['schemas']['AdminTripDayDto']
type Departure = components['schemas']['AdminDepartureDto']

/** `PUT /admin/trips/:id/days` (spec M3-07 AC-2): answers with the days sent, numbered from 1 (or 0 with Day 0). */
export const saveDaysHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { days: Omit<Day, 'id' | 'dayNumber'>[]; startsNightBefore: boolean }
    const first = body.startsNightBefore ? 0 : 1
    const data = body.days.map((sent, index) => ({
      ...day(index + first, sent),
      stops: (sent.stops ?? []).map((stop, at) => ({ ...stop, id: `s-${index}-${at}`, sortOrder: at })),
    }))
    return HttpResponse.json({ data, startsNightBefore: body.startsNightBefore })
  },
) => recorded('put', '/api/v1/admin/trips/:id/days', answer)

/** `PUT /admin/trips/:id/inclusions` (spec M3-07 AC-6): answers with the lines sent. */
export const saveInclusionsHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { inclusions: { kind: 'included' | 'excluded'; text: string }[] }
    return HttpResponse.json({
      data: body.inclusions.map((line, sortOrder) => ({ ...line, id: `new-${sortOrder}`, sortOrder })),
    })
  },
) => recorded('put', '/api/v1/admin/trips/:id/inclusions', answer)

/** `POST /admin/trips/:id/departures` (spec M3-07 AC-8): a new scheduled departure. */
export const createDepartureHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(departure({ id: 'd-new', ...((await request.json()) as Pick<Departure, 'startDate'>) }), {
      status: 201,
    }),
) => recorded('post', '/api/v1/admin/trips/:id/departures', answer)

/** `PATCH /admin/departures/:id` (spec M3-07 AC-8): the saved departure with the changes. */
export const updateDepartureHandler = (
  answer: Answer = async (request) => {
    const id = new URL(request.url).pathname.split('/').pop()!
    const saved = NARAN_TRIP.departures.find((item) => item.id === id)!
    return HttpResponse.json({ ...saved, ...((await request.json()) as object) })
  },
) => recorded('patch', '/api/v1/admin/departures/:id', answer)
