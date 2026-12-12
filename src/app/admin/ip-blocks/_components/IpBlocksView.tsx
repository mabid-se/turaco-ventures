'use client'

import { ShieldBan } from 'lucide-react'
import { type KeyboardEvent, useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import { useIpBlocksView } from '@/hooks/use-ip-blocks'
import type { IpBlocksTab, IpBlocksView as View } from '@/lib/ip-blocks'

import BlockDialog from './BlockDialog'
import BlockedList from './BlockedList'
import RefusedList from './RefusedList'

const TABS: { tab: IpBlocksTab; label: string }[] = [
  { tab: 'blocked', label: 'Blocked' },
  { tab: 'refused', label: 'Refused requests' },
]
const ARROW_STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

type IpBlocksViewProps = { initial: View; today: string }

/**
 * `/admin/ip-blocks` (spec M7-09 AC-2, AC-5, AC-6; Q1 A, Q3 A on the M5-08 list frame): the title, "Block an
 * address", and the Blocked and Refused requests tabs. The arrow keys move between the tabs. After a block the
 * Blocked tab opens with no filters, so the new block is first.
 */
const IpBlocksView = ({ initial, today }: IpBlocksViewProps) => {
  const { view, openTab, setBlocked, setRefused } = useIpBlocksView(initial)
  const [blocking, setBlocking] = useState<{ ip: string } | null>(null)
  // Only the open tab is in the Tab order and names its panel; the other is reached with the arrow keys.
  const tabProps = (tab: IpBlocksTab) =>
    tab === view.tab ? { tabIndex: 0, 'aria-controls': `ip-blocks-panel-${tab}` } : { tabIndex: -1 }
  const move = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = ARROW_STEPS[event.key]
    if (!step) return
    const index = TABS.findIndex((item) => item.tab === view.tab)
    const next = TABS[(index + step + TABS.length) % TABS.length]!
    openTab(next.tab)
    document.getElementById(`ip-blocks-tab-${next.tab}`)?.focus()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-h2">Blocked addresses</h1>
          <p className="mt-2 text-muted-foreground">Requests our server refused, and the addresses it blocks.</p>
        </div>
        <Button type="button" onClick={() => setBlocking({ ip: '' })}>
          <ShieldBan aria-hidden="true" />
          Block an address
        </Button>
      </div>
      <div
        role="tablist"
        aria-label="Blocked addresses"
        className="mt-6 inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full bg-muted p-1"
      >
        {TABS.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`ip-blocks-tab-${tab}`}
            aria-selected={view.tab === tab}
            {...tabProps(tab)}
            onClick={() => openTab(tab)}
            onKeyDown={move}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm motion-reduce:transition-none"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`ip-blocks-panel-${view.tab}`}
        aria-labelledby={`ip-blocks-tab-${view.tab}`}
        key={view.tab}
        className="mt-5 rounded-2xl border bg-card text-card-foreground shadow-sm transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0"
      >
        {view.tab === 'blocked' && <BlockedList filters={view.blocked} onChange={setBlocked} />}
        {view.tab === 'refused' && (
          <RefusedList
            filters={view.refused}
            today={today}
            onChange={setRefused}
            onBlock={(ip) => setBlocking({ ip })}
          />
        )}
      </div>
      <BlockDialog
        open={blocking !== null}
        ip={blocking?.ip ?? ''}
        onOpenChange={(open) => !open && setBlocking(null)}
        onBlocked={() => openTab('blocked')}
      />
    </>
  )
}

export default IpBlocksView
