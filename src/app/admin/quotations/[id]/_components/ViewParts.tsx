import { type ReactNode, useId } from 'react'

/** A named fact of the read view (spec M4-11 AC-4). */
export const Fact = ({ term, children }: { term: string; children: ReactNode }) => {
  const id = useId()
  return (
    <div className="grid gap-0.5">
      <dt id={id} className="text-sm text-muted-foreground">
        {term}
      </dt>
      <dd aria-labelledby={id}>{children}</dd>
    </div>
  )
}

/** A card of the read view, named by its h2. */
export const Card = ({ title, children }: { title: string; children: ReactNode }) => {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
      <h2 id={id} className="font-sans text-base font-semibold">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}
