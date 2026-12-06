'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { Button } from '@/app/_components/ui/button'
import { useLeadInbox } from '@/hooks/use-lead-inbox'
import { useStaffOptions } from '@/hooks/use-staff-options'
import {
  clearedInbox,
  isFiltered,
  type LeadInboxState,
  type LeadView,
  PAGE_SIZES,
  type PageSize,
} from '@/lib/lead-inbox'
import { countLabel } from '@/lib/utils'
import { NEW_LEAD_PAGE_LINK } from '@/lib/auth'
import { Inbox, Kanban, Plus, SearchX, Table2 } from 'lucide-react'
import Link from 'next/link'

import LeadBoard from './LeadBoard'
import LeadCards from './LeadCards'
import LeadFilters from './LeadFilters'
import LeadTable from './LeadTable'

type LeadsInboxProps = {
  initial: LeadInboxState
  /** The super admin and admins: every lead, the "Assigned to" chip and column (spec M2-05 Authorization). */
  canAssign: boolean
}

const VIEWS: { value: LeadView; label: string; icon: React.ReactNode }[] = [
  { value: 'table', label: 'Table', icon: <Table2 className="size-4" aria-hidden="true" /> },
  { value: 'board', label: 'Board', icon: <Kanban className="size-4" aria-hidden="true" /> },
]

const COPY = {
  assign: {
    title: 'Leads',
    from: 'from the website and the team',
    empty: 'No leads yet',
    emptyLine: 'Quote requests from the website appear here.',
  },
  own: {
    title: 'Your leads',
    from: 'assigned to you',
    empty: 'No leads assigned to you yet',
    emptyLine: 'When an admin assigns you a lead, it appears here.',
  },
}

/**
 * The leads inbox (spec M2-05 AC-2 to AC-9, M4-01; mockups `m2-09` and `m4-01`): the title and API total, the view
 * switch from 1024 px, the toolbar, then the table (from 1024 px) or the board, the phone cards and their pages, or
 * the loading, empty, no-match and error states.
 */
const LeadsInbox = ({ initial, canAssign }: LeadsInboxProps) => {
  const inbox = useLeadInbox(initial)
  const staff = useStaffOptions(canAssign)
  const copy = COPY[canAssign ? 'assign' : 'own']
  const { state, list, update } = inbox

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2">{copy.title}</h1>
          <TotalLine list={list} from={copy.from} filtered={isFiltered(state)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden lg:block">
            <SegmentedControl
              label="View"
              options={VIEWS}
              value={state.view}
              onChange={(view) => update({ ...state, view })}
            />
          </div>
          <Button asChild>
            <Link href={NEW_LEAD_PAGE_LINK}>
              <Plus aria-hidden="true" />
              Add lead
            </Link>
          </Button>
        </div>
      </div>
      <LeadFilters state={state} onChange={update} canAssign={canAssign} staff={staff} />
      <section
        aria-label="Lead results"
        className="mt-5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
      >
        <Results inbox={inbox} canAssign={canAssign} copy={copy} onClear={() => update(clearedInbox(state))} />
      </section>
    </>
  )
}

type Inbox = ReturnType<typeof useLeadInbox>

const TotalLine = ({ list, from, filtered }: { list: Inbox['list']; from: string; filtered: boolean }) => {
  if (list.status === 'loading') return <p className="mt-1 text-muted-foreground">Loading leads</p>
  if (list.status === 'error') return null
  if (list.total === 0 && filtered) {
    return (
      <p className="mt-1 text-muted-foreground">
        <strong className="font-semibold text-foreground">0 leads</strong> match these filters
      </p>
    )
  }
  return (
    <p className="mt-1 text-muted-foreground">
      <strong className="font-semibold text-foreground">{countLabel(list.total, 'lead')}</strong> {from}
    </p>
  )
}

type ResultsProps = { inbox: Inbox; canAssign: boolean; copy: (typeof COPY)['own']; onClear: () => void }

const Results = ({ inbox, canAssign, copy, onClear }: ResultsProps) => {
  const { state, list, update, retry } = inbox
  if (list.status === 'error') {
    return (
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <ErrorState
          title="We could not load the leads"
          message="Check your connection and try again."
          onRetry={retry}
        />
      </div>
    )
  }
  const ready = list.status === 'ready'
  if (ready && list.total === 0) {
    if (!isFiltered(state)) return <EmptyBlock icon={<Inbox />} title={copy.empty} description={copy.emptyLine} />
    return (
      <EmptyBlock
        icon={<SearchX />}
        title="No leads match these filters"
        description="Try another name, phone or TV number, or clear the filters."
        action={
          <Button type="button" variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    )
  }

  const leads = ready ? list.leads : []
  const isRefreshing = ready && list.isPaging
  const lists = { leads, isLoading: !ready, isRefreshing, canAssign }
  const pages = ready && (
    <ListPages
      page={state.page}
      pageCount={list.pageCount}
      pageSize={state.pageSize}
      total={list.total}
      isPaging={list.isPaging}
      onPageChange={(page) => update({ ...state, page })}
      pageSizes={PAGE_SIZES}
      onPageSizeChange={(pageSize) => update({ ...state, pageSize: pageSize as PageSize, page: 1 })}
    />
  )
  const phones = (
    <div data-view={state.view} className="overflow-hidden rounded-2xl border bg-card shadow-sm lg:hidden">
      <LeadCards {...lists} />
      {pages}
    </div>
  )

  if (state.view === 'board') {
    return (
      <>
        <div className="hidden lg:block">
          <LeadBoard state={state} canAssign={canAssign} />
        </div>
        {phones}
      </>
    )
  }
  return (
    <div data-view="table" className="overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="hidden lg:block">
        <LeadTable {...lists} sort={state.sort} onSortChange={(sort) => update({ ...state, sort, page: 1 })} />
      </div>
      <div className="lg:hidden">
        <LeadCards {...lists} />
      </div>
      {pages}
    </div>
  )
}

const EmptyBlock = (props: Parameters<typeof EmptyState>[0]) => (
  <div className="rounded-2xl border bg-card p-4 shadow-sm">
    <EmptyState {...props} />
  </div>
)

export default LeadsInbox
