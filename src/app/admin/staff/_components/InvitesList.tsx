'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import type { StaffPageList } from '@/hooks/use-staff-page'
import { ROLE_LABELS } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { STAFF_PAGE_SIZE, type StaffInvite } from '@/lib/staff'
import { MailOpen } from 'lucide-react'
import { useMemo } from 'react'

type InvitesListProps = {
  list: StaffPageList<StaffInvite>
  page: number
  onPageChange: (page: number) => void
  onRetry: () => void
  onCancel: (invite: StaffInvite) => void
}

const BADGES = {
  pending: { tone: 'warning', label: 'Pending', line: 'Expires' },
  expired: { tone: 'outline', label: 'Expired', line: 'Expired' },
} as const

/** "Sent November 25th, 2026 by Ayesha Khan", without "by" when the inviting user is gone (spec M2-06 UI states). */
const sentLine = (invite: StaffInvite) =>
  [`Sent ${formatDate(invite.createdAt)}`, invite.invitedBy && `by ${invite.invitedBy.name}`].filter(Boolean).join(' ')

const expiryLine = (invite: StaffInvite) => `${BADGES[invite.status].line} ${formatDate(invite.expiresAt)}`

/**
 * The Invites tab (spec M2-06 AC-5, AC-11): outstanding invites, newest first, as a table from 1024 px and cards
 * below, with "Cancel invite" on each; or the loading, no-invites and error states.
 */
const InvitesList = ({ list, page, onPageChange, onRetry, onCancel }: InvitesListProps) => {
  const columns = useMemo<DataTableColumn<StaffInvite>[]>(
    () => [
      {
        id: 'email',
        header: 'Email',
        cell: (invite) => (
          <span>
            <span className="block font-semibold">{invite.email}</span>
            <span className="block text-xs text-muted-foreground">{sentLine(invite)}</span>
          </span>
        ),
      },
      { id: 'role', header: 'Role', cell: (invite) => ROLE_LABELS[invite.role] },
      {
        id: 'expiry',
        header: 'Expiry',
        cell: (invite) => (
          <span>
            <StatusBadge tone={BADGES[invite.status].tone} label={BADGES[invite.status].label} status={invite.status} />
            <span className="block text-xs text-muted-foreground">{expiryLine(invite)}</span>
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        hideHeader: true,
        align: 'end',
        cell: (invite) => <CancelButton invite={invite} onCancel={onCancel} />,
      },
    ],
    [onCancel],
  )

  if (list.status === 'error') {
    return (
      <div className="p-4">
        <ErrorState
          title="We could not load this list"
          message="Check your connection and try again."
          onRetry={onRetry}
        />
      </div>
    )
  }
  if (list.status === 'ready' && list.total === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<MailOpen />}
          title="No invites waiting"
          description='Invite someone with "Invite staff". Accepted and cancelled invites leave this list.'
        />
      </div>
    )
  }

  const ready = list.status === 'ready'
  const invites = ready ? list.rows : []
  return (
    <>
      <div className="hidden lg:block">
        <DataTable
          caption="Invites"
          columns={columns}
          rows={invites}
          getRowId={(invite) => invite.id}
          isLoading={!ready}
          isRefreshing={ready && list.isPaging}
          empty={{ title: '', description: '' }}
        />
      </div>
      <ul aria-label="Invites" aria-busy={!ready || undefined} className="divide-y aria-busy:opacity-60 lg:hidden">
        {invites.map((invite) => (
          <li
            key={invite.id}
            className="px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
          >
            <span className="flex flex-wrap items-center gap-2 font-semibold">
              {invite.email}
              <StatusBadge tone={BADGES[invite.status].tone} label={BADGES[invite.status].label} />
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {ROLE_LABELS[invite.role]} · {expiryLine(invite)} · {sentLine(invite)}
            </span>
            <CancelButton invite={invite} onCancel={onCancel} />
          </li>
        ))}
      </ul>
      {ready && (
        <ListPages
          page={page}
          pageCount={list.pageCount}
          pageSize={STAFF_PAGE_SIZE}
          total={list.total}
          isPaging={list.isPaging}
          onPageChange={onPageChange}
        />
      )}
    </>
  )
}

const CancelButton = ({ invite, onCancel }: { invite: StaffInvite; onCancel: (invite: StaffInvite) => void }) => (
  <Button
    type="button"
    variant="ghost"
    aria-label={`Cancel invite for ${invite.email}`}
    onClick={() => onCancel(invite)}
    className="text-destructive"
  >
    Cancel invite
  </Button>
)

export default InvitesList
