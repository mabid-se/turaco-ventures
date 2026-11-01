import type { ReactNode } from 'react'

type EmptyStateProps = {
  /** A Lucide icon element, for example <Hotel />. Decorative. */
  icon?: ReactNode
  title: string
  /** One sentence that says what to do next. */
  description: string
  /** At most one button or link. */
  action?: ReactNode
}

/** Empty list or search result (spec M0-05 AC-4, DESIGN.md "Empty state block"). */
const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-12 text-center text-card-foreground">
      {icon && (
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"
        >
          {icon}
        </span>
      )}
      <h2 className="font-sans text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export default EmptyState
