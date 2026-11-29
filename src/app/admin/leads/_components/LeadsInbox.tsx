'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Button } from '@/app/_components/ui/button'
import { useLeadInbox } from '@/hooks/use-lead-inbox'
import { useStaffOptions } from '@/hooks/use-staff-options'
import {
  clearedInbox,
  isFiltered,
  type LeadInboxState,
  PAGE_SIZES,
  type PageSize,
  SORT_OPTIONS,
  sortFromValue,
  sortValueOf,
} from '@/lib/lead-inbox'
import { countLabel } from '@/lib/utils'
import { Inbox, SearchX } from 'lucide-react'

import LeadCards from './LeadCards'
import LeadFilters from './LeadFilters'
import LeadTable from './LeadTable'

type LeadsInboxProps = {
  initial: LeadInboxState
  /** The super admin and admins: every lead, the "Assigned to" chip and column (spec M2-05 Authorization). */
  canAssign: boolean
}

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
 * The leads inbox (spec M2-05 AC-2 to AC-9, mockup `m2-09`): the title and API total, the filters, then the table
 * (from 1024 px) or the cards, with the pages, or the loading, empty, no-match and error states.
 */
const LeadsInbox = ({ initial, canAssign }: LeadsInboxProps) => {
  const inbox = useLeadInbox(initial)
  const staff = useStaffOptions(canAssign)
  const copy = COPY[canAssign ? 'assign' : 'own']
  const { state, list, update } = inbox
  const change = (patch: Partial<LeadInboxState>) => update({ ...state, ...patch })

  return (
    <>
      <h1 className="text-h2">{copy.title}</h1>
      <TotalLine list={list} from={copy.from} filtered={isFiltered(state)} />
      <div className="mt-6 overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
        <LeadFilters state={state} onChange={update} canAssign={canAssign} staff={staff} />
        <section
          aria-label="Lead results"
          className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <Results inbox={inbox} canAssign={canAssign} copy={copy} onClear={() => update(clearedInbox(state))} />
        </section>
      </div>
      {list.status === 'ready' && list.total > 0 && (
        <div className="mt-4 lg:hidden">
          <ComboboxField
            label="Sort"
            options={SORT_OPTIONS}
            value={sortValueOf(state.sort)}
            onChange={(value) => change({ sort: sortFromValue(value), page: 1 })}
          />
        </div>
      )}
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
      <div className="p-4">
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
  return (
    <>
      <div className="hidden lg:block">
        <LeadTable {...lists} sort={state.sort} onSortChange={(sort) => update({ ...state, sort, page: 1 })} />
      </div>
      <div className="lg:hidden">
        <LeadCards {...lists} />
      </div>
      {ready && (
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
      )}
    </>
  )
}

const EmptyBlock = (props: Parameters<typeof EmptyState>[0]) => (
  <div className="p-4">
    <EmptyState {...props} />
  </div>
)

export default LeadsInbox
