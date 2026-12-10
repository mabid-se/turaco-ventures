import Stars from '@/app/_components/shared/Stars'
import { Badge } from '@/app/_components/ui/badge'
import { formatMonth } from '@/lib/format/formatMonth'
import { initialsOf } from '@/lib/utils'
import { CircleCheck } from 'lucide-react'

/** The parts of a public review this card shows (the API's `PublicReviewDto` fits it). */
export type QuotedReview = {
  rating: number
  text: string
  travelMonth: string | null
  author: { displayName: string; city: string | null }
  travelledWithUs: boolean
}

/** "Ayesha K., Lahore", or the name alone without a city (spec M5-09 AC-3, AC-8). */
export const authorLine = ({ displayName, city }: QuotedReview['author']) =>
  [displayName, city].filter(Boolean).join(', ')

/**
 * One published review on a trip page (spec M5-09 AC-3, mockup `m1-05`): stars, "Travelled with us" when true, the
 * text in quotes, initials, the public name and city, and the travel month when given. Never email or phone.
 */
const ReviewQuote = ({ review }: { review: QuotedReview }) => (
  <article className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Stars rating={review.rating} />
      {review.travelledWithUs && (
        <Badge variant="success">
          <CircleCheck aria-hidden="true" />
          Travelled with us
        </Badge>
      )}
    </div>
    <blockquote className="mt-3 text-pretty">{`"${review.text}"`}</blockquote>
    <div className="mt-4 flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
      >
        {initialsOf(review.author.displayName)}
      </span>
      <p className="text-sm">
        <span className="block font-semibold">{authorLine(review.author)}</span>
        {review.travelMonth && (
          <span className="block text-muted-foreground">{`Travelled in ${formatMonth(review.travelMonth)}`}</span>
        )}
      </p>
    </div>
  </article>
)

export default ReviewQuote
