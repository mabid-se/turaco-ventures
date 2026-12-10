import type { ReactNode } from 'react'

import AccountTabs from './AccountTabs'

type AccountBandProps = {
  title: string
  intro: string
  /** At most one action beside the title, for example "Write a review" (M5-07). */
  action?: ReactNode
}

/**
 * The navy account band on every customer account page (spec M5-01 AC-1, mockup m5-01): "My account", the page title
 * and intro, then the account tabs. The header sits over it (an overlay route).
 */
const AccountBand = ({ title, intro, action }: AccountBandProps) => (
  <section
    aria-labelledby="page-title"
    className="relative isolate bg-inverse bg-topo pt-28 text-inverse-foreground lg:pt-32"
  >
    <div className="mx-auto w-full max-w-page px-gutter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-eyebrow text-primary uppercase">My account</p>
          <h1 id="page-title" className="mt-2 text-h1 wrap-break-word">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-inverse-muted">{intro}</p>
        </div>
        {action}
      </div>
      <AccountTabs />
    </div>
  </section>
)

export default AccountBand
