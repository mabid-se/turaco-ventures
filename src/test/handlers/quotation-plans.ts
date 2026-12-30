import type { components } from '@/lib/api/generated/schema'
import { NARAN_TRIP } from './admin-trips'

type Schemas = components['schemas']
type Detail = Schemas['QuotationDetailDto']

/** A quotation without a plan, as before M9-10. */
export const NO_PLAN: Pick<
  Detail,
  'title' | 'departureCity' | 'adults' | 'children' | 'startsNightBefore' | 'days' | 'inclusions'
> = {
  title: null,
  departureCity: null,
  adults: null,
  children: null,
  startsNightBefore: false,
  days: [],
  inclusions: [],
}

/** The plan of the `m4-03` sample, shortened to two days (spec M9-10). */
export const savedPlan: typeof NO_PLAN = {
  title: '5-Day Family Trip to Naran and Shogran',
  departureCity: 'Islamabad',
  adults: 2,
  children: 1,
  startsNightBefore: false,
  days: [
    {
      title: 'Islamabad to Naran',
      details: 'We reach Naran by evening.\n- 7:00 AM: Pickup in Islamabad\n- 6:00 PM: Check in at Naran',
      meals: ['dinner'],
      overnightPlace: 'Naran',
      travelTime: 'About 9 hours',
    },
    { title: 'Naran to Shogran', details: '', meals: [], overnightPlace: null, travelTime: null },
  ],
  inclusions: [
    { kind: 'included', text: 'Private Toyota Hiace with driver' },
    { kind: 'included', text: '2 nights in Naran' },
    { kind: 'excluded', text: 'Lunch and snacks' },
  ],
}

/** What `getQuotationPlan` answers for the Naran trip: a copy of the trip, starting the night before. */
export const tripPlan: Schemas['TripQuotationPlanDto'] = {
  title: NARAN_TRIP.title,
  departureCity: 'Lahore',
  startsNightBefore: true,
  days: [
    { title: 'Leave Lahore', details: '- 9:00 PM: Pickup', meals: [], overnightPlace: null, travelTime: null },
    {
      title: 'Lahore to Naran',
      details: 'A long drive.',
      meals: ['breakfast', 'dinner'],
      overnightPlace: 'Naran',
      travelTime: 'About 12 hours',
    },
  ],
  inclusions: [
    { kind: 'included', text: 'Breakfast and dinner' },
    { kind: 'excluded', text: 'Boat rides' },
  ],
}
