import { z } from 'zod'

// The review dialog's form rules, apart from `@/lib/review`, which trip pages load for the star average: zod comes only
// with the form (spec M7-12 AC-1).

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
