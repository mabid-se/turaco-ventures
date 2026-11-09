import type { ReactNode } from 'react'

type LandingSectionProps = {
  /** Prefix for the heading id; the section is named by its heading. */
  id: string
  eyebrow: string
  title: string
  /** A line or link on the right of the heading (wraps below it on phones). */
  aside?: ReactNode
  /** muted: the sand band between plain sections, as in the mockup. */
  tone?: 'plain' | 'muted'
  /** True while the section's content loads (skeletons). */
  isBusy?: boolean
  children: ReactNode
}

/** The frame of a landing section (mockup ui-section and ui-container): eyebrow, h2, optional aside, content. */
const LandingSection = ({ id, eyebrow, title, aside, tone = 'plain', isBusy, children }: LandingSectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    aria-busy={isBusy}
    data-tone={tone}
    className="py-section data-[tone=muted]:bg-muted"
  >
    <div className="mx-auto w-full max-w-page px-gutter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">{eyebrow}</p>
          <h2 id={`${id}-title`} className="mt-2 max-w-2xl text-h2">
            {title}
          </h2>
        </div>
        {aside}
      </div>
      {children}
    </div>
  </section>
)

export default LandingSection
