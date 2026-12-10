import { Star } from 'lucide-react'

/**
 * A review's stars, read as "4 out of 5 stars" (spec M5-07 AC-2, M5-08, M5-09); a trip average passes its own label
 * ("4.6 out of 5 stars") with the rounded stars.
 */
const Stars = ({ rating, label = `${rating} out of 5 stars` }: { rating: number; label?: string }) => (
  <span role="img" aria-label={label} className="inline-flex gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        aria-hidden="true"
        data-on={star <= rating}
        className="size-4 text-muted-foreground data-[on=true]:fill-primary data-[on=true]:text-primary"
      />
    ))}
  </span>
)

export default Stars
