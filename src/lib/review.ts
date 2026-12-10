import { z } from 'zod'

/** The star words, 1 to 5 (spec M5-07 AC-4). */
export const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'] as const

/** A review's status badge (spec M5-07 AC-2, M5-08). */
export const REVIEW_STATUS_BADGES = {
  pending: { label: 'Pending', tone: 'warning' },
  published: { label: 'Published', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'destructive' },
} as const

const RATING_RULE = 'Pick 1 to 5 stars'

/**
 * The review dialog's rules (spec M5-07 AC-5): 1 to 5 stars and 20 to 1,000 characters after trimming. An empty
 * `tripId` is a general review; an empty `travelMonth` is "Not sure".
 */
export const reviewSchema = z.object({
  rating: z.number().int(RATING_RULE).min(1, RATING_RULE).max(5, RATING_RULE),
  text: z.string().trim().min(20, 'Write at least 20 characters.').max(1000, 'Keep the review to 1,000 characters.'),
  tripId: z.string(),
  travelMonth: z.string(),
})

export type ReviewInput = z.input<typeof reviewSchema>
export type ReviewValues = z.output<typeof reviewSchema>

/** The web's preview of the public name (spec M5-07 AC-4): "Amna S. from Lahore"; the API decides what shows. */
export function publicName(name: string, city: string | null): string {
  const [first = name, ...rest] = name.trim().split(/\s+/)
  const initial = rest.at(-1)?.[0]
  const shown = initial ? `${first} ${initial.toUpperCase()}.` : first
  return city ? `${shown} from ${city}` : shown
}

/** The current month and the 11 before, newest first, as `YYYY-MM` (spec M5-07 AC-4); `today` is `YYYY-MM-DD`. */
export function recentMonths(today: string, count = 12): string[] {
  const [year, month] = today.split('-').map(Number) as [number, number]
  return Array.from({ length: count }, (_, back) => {
    const index = year * 12 + (month - 1) - back
    return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
  })
}

/** The staff list's chips with their API names (spec M5-08 AC-3); trips are ids the API knows. */
export const ADMIN_REVIEW_CHIPS = {
  status: ['pending', 'published', 'rejected'],
  tripId: (value: string) => value.length > 0 && value.length <= 64,
  featured: ['true', 'false'],
} as const

/**
 * The list request for the API (spec M5-08 AC-3): `featured` is one flag, so one chosen value becomes `true` or
 * `false` (flipped when excluded) and both mean no filter; trips have no exclude mode.
 */
export function toReviewQuery(query: Record<string, unknown>): Record<string, unknown> {
  const { featured, featuredMode, ...rest } = query
  delete rest.tripIdMode
  const values = Array.isArray(featured) ? [...new Set(featured as string[])] : []
  if (values.length !== 1) return rest
  const featuredOnly = values[0] === 'true'
  return { ...rest, featured: featuredMode === 'exclude' ? !featuredOnly : featuredOnly }
}

/** Reviews per load on a trip page, newest published first (spec M5-09 Assumptions). */
export const TRIP_REVIEWS_PAGE_SIZE = 6

/** The trip average as "4.6", always one decimal from the API's value (spec M5-09 AC-1, AC-2). */
export const formatAverage = (average: number) => average.toFixed(1)

/** "14 reviews", "1 review". */
export const reviewCount = (count: number) => `${count} ${count === 1 ? 'review' : 'reviews'}`
