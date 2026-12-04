'use client'

import { Eye, Plus } from 'lucide-react'
import Link from 'next/link'
import { type KeyboardEvent, type ReactNode, useRef } from 'react'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { ContentTab } from '@/lib/content-list'

type ContentListFrameProps = {
  /** "Destinations": the heading, and the tabs' label ("Active and archived destinations"). */
  title: string
  /** "8 destinations", once the count is known. */
  countLine: string | null
  /** The rest of the line under the heading: "in the order the website shows them. …". */
  blurb: string
  add: { label: string; href: string }
  canEdit: boolean
  tab: ContentTab
  counts: Record<ContentTab, number | null>
  onTabChange: (tab: ContentTab) => void
  /** The search and chips, then the results. */
  children: ReactNode
}

/**
 * The content list frame shared by destinations, hotels, transport and trips (spec M3-03, M3-08 Q1 C, mockup `m3-07`):
 * the heading with "Read only" or the add button, the active count, and the Active and Archived tabs.
 */
const ContentListFrame = (props: ContentListFrameProps) => {
  const { title, countLine, blurb, add, canEdit, tab, counts, onTabChange, children } = props
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h2">{title}</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          {countLine && (
            <p className="mt-2 text-muted-foreground">
              <strong className="font-semibold text-foreground">{countLine}</strong> · {blurb}
            </p>
          )}
        </div>
        {canEdit && (
          <Button asChild className="active:scale-95">
            <Link href={add.href}>
              <Plus aria-hidden="true" />
              {add.label}
            </Link>
          </Button>
        )}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <ContentTabs
          label={`Active and archived ${title.toLowerCase()}`}
          tab={tab}
          counts={counts}
          onChange={onTabChange}
        />
        <div
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          {children}
        </div>
      </div>
    </>
  )
}

const TABS: { tab: ContentTab; label: string }[] = [
  { tab: 'active', label: 'Active' },
  { tab: 'archived', label: 'Archived' },
]

type ContentTabsProps = {
  label: string
  tab: ContentTab
  counts: Record<ContentTab, number | null>
  onChange: (tab: ContentTab) => void
}

/** The two tabs; Left and Right move between them, as the tabs pattern asks. */
const ContentTabs = ({ label, tab, counts, onChange }: ContentTabsProps) => {
  const buttons = useRef<Record<ContentTab, HTMLButtonElement | null>>({ active: null, archived: null })
  const move = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = tab === 'active' ? 'archived' : 'active'
    onChange(next)
    buttons.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={move}
      className="flex scrollbar-none gap-6 overflow-x-auto border-b px-4 sm:px-5"
    >
      {TABS.map((item) => (
        <button
          key={item.tab}
          ref={(button) => {
            buttons.current[item.tab] = button
          }}
          type="button"
          role="tab"
          id={`tab-${item.tab}`}
          aria-selected={tab === item.tab}
          aria-controls={`panel-${item.tab}`}
          tabIndex={tab === item.tab ? 0 : -1}
          onClick={() => onChange(item.tab)}
          className="relative inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 px-1 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground aria-selected:text-foreground aria-selected:after:opacity-100 motion-reduce:transition-none"
        >
          {item.label}
          {counts[item.tab] !== null && (
            <>
              {' '}
              <Badge variant="secondary">{counts[item.tab]}</Badge>
            </>
          )}
        </button>
      ))}
    </div>
  )
}

export default ContentListFrame
