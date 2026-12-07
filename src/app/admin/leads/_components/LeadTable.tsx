'use client'

import DataTable, { type DataTableColumn, type DataTableSort } from '@/app/_components/shared/DataTable'
import { leadPageLink } from '@/lib/auth'
import { type LeadSort, type LeadSortKey, nextLeadSort } from '@/lib/lead-inbox'
import type { LeadListItem } from '@/lib/leads'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { AssigneeCell, ContactLine, DatesCell, QuickQuoteTag, ReceivedCell, RequestCell, StatusCell } from './LeadCells'

const COLUMNS: DataTableColumn<LeadListItem>[] = [
  { id: 'received_on', header: 'Received on', sortable: true, cell: (lead) => <ReceivedCell lead={lead} /> },
  {
    id: 'name',
    header: 'Name/Contact',
    sortable: true,
    cell: (lead) => (
      <span className="block">
        <span className="flex flex-wrap items-center gap-2">
          <Link
            href={leadPageLink(lead.id)}
            onClick={(event) => event.stopPropagation()}
            className="font-semibold hover:underline focus-visible:underline"
          >
            {lead.name}
          </Link>
          <QuickQuoteTag lead={lead} />
        </span>
        <ContactLine lead={lead} />
      </span>
    ),
  },
  { id: 'request', header: 'Request and Persons', cell: (lead) => <RequestCell lead={lead} /> },
  { id: 'travel_dates', header: 'Expected Dates', sortable: true, cell: (lead) => <DatesCell lead={lead} /> },
  { id: 'status', header: 'Status', align: 'center', cell: (lead) => <StatusCell lead={lead} /> },
]

const ASSIGNEE_COLUMN: DataTableColumn<LeadListItem> = {
  id: 'assignee',
  header: 'Assigned to',
  cell: (lead) => <AssigneeCell lead={lead} />,
}

type LeadTableProps = {
  leads: LeadListItem[]
  isLoading: boolean
  isRefreshing: boolean
  /** The super admin and admins see the "Assigned to" column (spec M2-05 Authorization behavior). */
  canAssign: boolean
  sort: LeadSort | null
  onSortChange: (sort: LeadSort | null) => void
}

/**
 * The inbox table from 1024 px (spec M2-05 AC-2, AC-6, AC-8): sortable headers, rows that open the lead on click,
 * and the name as the keyboard's link to it.
 */
const LeadTable = ({ leads, isLoading, isRefreshing, canAssign, sort, onSortChange }: LeadTableProps) => {
  const router = useRouter()
  const shown: DataTableSort = { id: sort?.key ?? 'received_on', desc: (sort?.order ?? 'desc') === 'desc' }
  const pressSort = (next: DataTableSort | null) =>
    onSortChange(nextLeadSort(sort, (next?.id ?? shown.id) as LeadSortKey))

  return (
    <DataTable
      caption="Leads"
      columns={canAssign ? [...COLUMNS, ASSIGNEE_COLUMN] : COLUMNS}
      rows={leads}
      getRowId={(lead) => lead.id}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      onRowClick={(lead) => router.push(leadPageLink(lead.id))}
      empty={{ title: '', description: '' }}
      sorting={shown}
      onSortingChange={pressSort}
    />
  )
}

export default LeadTable
