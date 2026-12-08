'use client'

import { Eye, FileText } from 'lucide-react'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import { Badge } from '@/app/_components/ui/badge'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useQuotationList } from '@/hooks/use-quotations'
import { canSee, LEADS_PAGE_LINK, type Role } from '@/lib/auth'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { QUOTATION_CHIPS, QUOTATION_STATUS_ITEMS, QUOTATION_TYPES, TYPE_LABELS } from '@/lib/quotation-builder'
import { countLabel } from '@/lib/utils'

import QuotationRows from './QuotationRows'

type State = ContentListState<typeof QUOTATION_CHIPS>

const STATUS_LABELS = Object.fromEntries(Object.entries(QUOTATION_STATUS_ITEMS).map(([key, item]) => [key, item.label]))
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
const TYPE_OPTIONS = QUOTATION_TYPES.map(({ value, label }) => ({ value, label }))

const TEXTS: ContentTexts = {
  loadError: 'We could not load the quotations',
  noMatch: 'No quotations match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No quotations yet',
  noneHint: 'A quotation starts from a lead: open the lead and choose "Create quotation".',
  noneIcon: <FileText />,
}

/** The line under the heading (UI states): sales see only their own leads' quotations (decision 29). */
const introFor = (role: Role) =>
  role === 'sales'
    ? 'Your quotations for the leads assigned to you, newest first.'
    : "Every quotation, newest first. A new one starts from a lead's page."

type FiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search (number or lead name) and the Status and Type chips, each including or excluding (AC-2). Back to page 1. */
const QuotationFilters = ({ state, onChange }: FiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const { status, type } = state.chips
  return (
    <form
      role="search"
      aria-label="Filter quotations"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search quotations"
        placeholder="Number or lead name"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No statuses match"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(chip) => change({ chips: { ...state.chips, status: chip } })}
      />
      <FilterChip
        name="Type"
        label={chipLabel('Type', type, TYPE_LABELS)}
        searchLabel="Search types"
        noMatch="No types match"
        options={TYPE_OPTIONS}
        value={type}
        onChange={(chip) => change({ chips: { ...state.chips, type: chip } })}
      />
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

type QuotationsListProps = { initial: State; role: Role }

/**
 * `/admin/quotations` (spec M4-11 AC-1, AC-2, mockup `m4-04`): every quotation the API lets this person see, newest
 * first. Nobody adds here; the empty state points lead roles to the leads. Operations and accounts only read.
 */
const QuotationsList = ({ initial, role }: QuotationsListProps) => {
  const quotations = useQuotationList(initial)
  const { state, update, list } = quotations
  const total = list.data?.meta.total
  const readOnly = !canSee(role, 'quotation-building')

  return (
    <>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-h2">Quotations</h1>
          {readOnly && (
            <Badge variant="secondary">
              <Eye aria-hidden="true" />
              Read only
            </Badge>
          )}
        </div>
        {total !== undefined && (
          <p className="mt-2 text-muted-foreground">
            <strong className="font-semibold text-foreground">{countLabel(total, 'quotation')}</strong> ·{' '}
            {introFor(role)}
          </p>
        )}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <QuotationFilters state={state} onChange={update} />
        <ContentResults
          content={quotations}
          texts={TEXTS}
          canEdit={canSee(role, 'leads')}
          add={{ label: 'Open the leads', href: LEADS_PAGE_LINK }}
        >
          {(rows) => <QuotationRows {...rows} />}
        </ContentResults>
      </div>
    </>
  )
}

export default QuotationsList
