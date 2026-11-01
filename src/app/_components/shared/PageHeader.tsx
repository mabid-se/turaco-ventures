import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  eyebrow?: string
  description?: string
  actions?: ReactNode
}

/** The one h1 of a page (spec M0-05 AC-1). Fraunces for the title only (DESIGN.md "Typography"). */
export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        {eyebrow && <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">{eyebrow}</p>}
        <h1 className="font-heading text-h1 text-foreground">{title}</h1>
        {description && <p className="max-w-prose text-muted-foreground">{description}</p>}
      </div>
      {actions && (
        <div role="group" aria-label="Page actions" className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  )
}
