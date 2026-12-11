import { type ReactNode, useId } from 'react'

type SummaryCardProps = { icon: ReactNode; label: string; note: string; children: ReactNode }

/**
 * DESIGN.md "Summary card": a label with an icon, the figure, one muted line. The Overview (spec M6-02), the
 * Payments totals (spec M6-05 AC-2) and the report (spec M6-06 AC-3) use it.
 */
const SummaryCard = ({ icon, label, note, children }: SummaryCardProps) => {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
    >
      <p id={id} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="mt-3 font-heading text-h3 tabular-nums">{children}</p>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
    </section>
  )
}

export default SummaryCard
