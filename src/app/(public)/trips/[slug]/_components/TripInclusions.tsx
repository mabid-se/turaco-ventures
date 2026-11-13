import type { Trip } from '@/app/(public)/trips/[slug]/_components/TripHero'
import { EYEBROW } from '@/app/(public)/trips/[slug]/_components/TripOverview'
import { cn } from '@/lib/utils'
import { Check, type LucideIcon, X } from 'lucide-react'

type Inclusion = Trip['inclusions'][number]

type InclusionCardProps = { id: string; title: string; items: Inclusion[]; icon: LucideIcon; iconClass: string }

const InclusionCard = ({ id, title, items, icon: Icon, iconClass }: InclusionCardProps) => {
  if (items.length === 0) return null
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-5 text-card-foreground">
      <h3 id={id} className="text-h3">
        {title}
      </h3>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3">
            <Icon className={cn('mt-1 size-5 shrink-0', iconClass)} aria-hidden="true" />
            {item.text}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "What you pay for" (spec M1-04 AC-7): two cards by `kind`, each hidden when empty; the section too when both are. */
const TripInclusions = ({ inclusions }: { inclusions: Inclusion[] }) => {
  if (inclusions.length === 0) return null
  return (
    <section aria-labelledby="inclusions-title">
      <p className={EYEBROW}>What you pay for</p>
      <h2 id="inclusions-title" className="mt-2 text-h2">
        Included and not included
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <InclusionCard
          id="included-title"
          title="Included"
          items={inclusions.filter((item) => item.kind === 'included')}
          icon={Check}
          iconClass="text-success"
        />
        <InclusionCard
          id="excluded-title"
          title="Not included"
          items={inclusions.filter((item) => item.kind === 'excluded')}
          icon={X}
          iconClass="text-destructive"
        />
      </div>
    </section>
  )
}

export default TripInclusions
