'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import PersonAvatar from '@/app/_components/shared/PersonAvatar'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { formatDate } from '@/lib/format/formatDate'
import type { StaffMember } from '@/lib/staff'
import { useMemo } from 'react'

import { type MemberAction, NameLine, PhoneText, RoleText, RowMenu, StatusText } from './StaffCells'

type StaffRowsProps = {
  members: StaffMember[]
  isLoading: boolean
  isRefreshing: boolean
  /** The signed-in super admin: their own row says "You" and has no actions. */
  meId: string
  onAction: (action: MemberAction, member: StaffMember) => void
}

/** The staff as a table from 1024 px and as cards below it (spec M2-06 AC-2, mockup `m2-11`). */
const StaffRows = (props: StaffRowsProps) => (
  <>
    <div className="hidden lg:block">
      <StaffTable {...props} />
    </div>
    <div className="lg:hidden">
      <StaffCards {...props} />
    </div>
  </>
)

const StaffTable = ({ members, isLoading, isRefreshing, meId, onAction }: StaffRowsProps) => {
  const columns = useMemo<DataTableColumn<StaffMember>[]>(
    () => [
      {
        id: 'name',
        header: 'Name/Email',
        cell: (member) => (
          <span className="flex items-center gap-3">
            <PersonAvatar person={member} />
            <span className="min-w-0">
              <NameLine member={member} isMe={member.id === meId} />
              <span className="block text-xs text-muted-foreground">{member.email}</span>
            </span>
          </span>
        ),
      },
      { id: 'phone', header: 'Phone', cell: (member) => <PhoneText phone={member.phone} /> },
      { id: 'role', header: 'Role', cell: (member) => <RoleText member={member} /> },
      { id: 'status', header: 'Status', cell: (member) => <StatusText member={member} /> },
      { id: 'joined', header: 'Joined on', cell: (member) => formatDate(member.createdAt) },
      {
        id: 'actions',
        header: 'Actions',
        hideHeader: true,
        align: 'end',
        cell: (member) => <Actions member={member} isMe={member.id === meId} onAction={onAction} />,
      },
    ],
    [meId, onAction],
  )
  return (
    <DataTable
      caption="Staff members"
      columns={columns}
      rows={members}
      getRowId={(member) => member.id}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      empty={{ title: '', description: '' }}
    />
  )
}

type ActionsProps = { member: StaffMember; isMe: boolean; onAction: StaffRowsProps['onAction'] }

const Actions = ({ member, isMe, onAction }: ActionsProps) => {
  if (isMe) return <span className="text-xs text-muted-foreground">Your own account</span>
  return <RowMenu member={member} onAction={onAction} />
}

const StaffCards = ({ members, isLoading, isRefreshing, meId, onAction }: StaffRowsProps) => {
  if (isLoading) return <CardSkeletons />
  return (
    <ul aria-label="Staff members" aria-busy={isRefreshing || undefined} className="divide-y aria-busy:opacity-60">
      {members.map((member) => (
        <li
          key={member.id}
          className="flex items-start gap-3 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <PersonAvatar person={member} size="md" />
          <span className="min-w-0 flex-1">
            <NameLine member={member} isMe={member.id === meId} />
            <span className="block truncate text-sm text-muted-foreground">{member.email}</span>
            <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <RoleText member={member} />
              <StatusText member={member} />
              <span>Joined {formatDate(member.createdAt)}</span>
            </span>
          </span>
          {member.id !== meId && <RowMenu member={member} onAction={onAction} />}
        </li>
      ))}
    </ul>
  )
}

const CardSkeletons = () => (
  <ul aria-label="Staff members" aria-busy="true" className="divide-y">
    {[1, 2, 3, 4].map((card) => (
      <li key={card} className="flex items-center gap-3 px-4 py-4">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <span className="min-w-0 flex-1">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-2 h-3 w-56 max-w-full" />
        </span>
      </li>
    ))}
  </ul>
)

export default StaffRows
