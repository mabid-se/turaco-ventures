import type { Trip } from '@/app/(public)/trips/[slug]/_components/TripHero'
import { splitParagraphs } from '@/lib/utils'
import { Check } from 'lucide-react'

export const EYEBROW = 'text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase'

/** "Overview" / "About this trip" (spec M1-04 AC-6): the description in paragraphs and the highlights. */
const TripOverview = ({ trip }: { trip: Trip }) => (
  <section aria-labelledby="overview-title">
    <p className={EYEBROW}>Overview</p>
    <h2 id="overview-title" className="mt-2 text-h2">
      About this trip
    </h2>
    <div className="mt-5 grid max-w-2xl gap-4 text-lg">
      {splitParagraphs(trip.description).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
    {trip.highlights.length > 0 && (
      <ul aria-label="Highlights" className="mt-6 grid gap-3 sm:grid-cols-2">
        {trip.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-3">
            <Check className="mt-1 size-5 shrink-0 text-success" aria-hidden="true" />
            {highlight}
          </li>
        ))}
      </ul>
    )}
  </section>
)

export default TripOverview
