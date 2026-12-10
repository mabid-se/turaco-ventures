'use client'

import { RATING_LABELS } from '@/lib/review'
import { Star } from 'lucide-react'
import { useId } from 'react'

type StarRatingFieldProps = { value: number; onChange: (rating: number) => void; error?: string }

/**
 * "Your rating" (spec M5-07 AC-4, AC-5): five radio stars named Poor to Excellent, the chosen word beside them, and
 * "Pick 1 to 5 stars" under them.
 */
const StarRatingField = ({ value, onChange, error }: StarRatingFieldProps) => {
  const id = useId()
  return (
    <div className="grid gap-2">
      <span id={`${id}-label`} className="text-sm font-medium">
        Your rating
      </span>
      <div className="flex items-center gap-3">
        <div
          role="radiogroup"
          aria-labelledby={`${id}-label`}
          aria-describedby={error && `${id}-error`}
          aria-invalid={error ? true : undefined}
          className="flex gap-1"
        >
          {RATING_LABELS.map((label, index) => (
            <label key={label} className="cursor-pointer">
              <input
                type="radio"
                name={`${id}-rating`}
                value={index + 1}
                checked={value === index + 1}
                aria-label={label}
                onChange={() => onChange(index + 1)}
                className="peer sr-only"
              />
              <Star
                aria-hidden="true"
                data-on={index < value}
                className="size-8 rounded-sm text-muted-foreground transition-transform peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 hover:scale-110 data-[on=true]:fill-primary data-[on=true]:text-primary motion-reduce:transition-none"
              />
            </label>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">{RATING_LABELS[value - 1]}</span>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export default StarRatingField
