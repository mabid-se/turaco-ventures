'use client'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { ROLE_LABELS } from '@/lib/auth'
import { displayPhone } from '@/lib/leads'
import type { StaffMember } from '@/lib/staff'
import { Ban, Ellipsis, RotateCcw, Shield } from 'lucide-react'

/** What a row menu asks for (spec M2-06 UI states "Row menu"). */
export type MemberAction = 'role' | 'deactivate' | 'reactivate'

export const NameLine = ({ member, isMe }: { member: StaffMember; isMe: boolean }) => (
  <span className="flex items-center gap-2 font-semibold">
    {member.name}
    {isMe && <Badge variant="outline">You</Badge>}
  </span>
)

export const PhoneText = ({ phone }: { phone: string | null }) => {
  if (!phone) return <span className="text-muted-foreground">Not added</span>
  return <span className="tabular-nums">{displayPhone(phone)}</span>
}

export const RoleText = ({ member }: { member: StaffMember }) => <>{ROLE_LABELS[member.role]}</>

/** A green dot with Active, or a grey one with Deactivated. */
export const StatusText = ({ member }: { member: StaffMember }) => (
  <span
    data-active={member.isActive}
    className="inline-flex items-center gap-1.5 text-muted-foreground data-[active=true]:text-foreground"
  >
    <span
      aria-hidden="true"
      data-active={member.isActive}
      className="size-2 rounded-full bg-muted-foreground data-[active=true]:bg-success"
    />
    {member.isActive ? 'Active' : 'Deactivated'}
  </span>
)

const ITEM = 'min-h-11 cursor-pointer gap-3 rounded-lg px-3 font-semibold'

type RowMenuProps = { member: StaffMember; onAction: (action: MemberAction, member: StaffMember) => void }

/** "Change role", then "Deactivate" or "Reactivate" (spec M2-06 AC-8, AC-9). */
export const RowMenu = ({ member, onAction }: RowMenuProps) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${member.name}`}>
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
      <DropdownMenuItem className={ITEM} onSelect={() => onAction('role', member)}>
        <Shield aria-hidden="true" />
        Change role
      </DropdownMenuItem>
      <StatusItem member={member} onAction={onAction} />
    </DropdownMenuContent>
  </DropdownMenu>
)

const StatusItem = ({ member, onAction }: RowMenuProps) => {
  if (!member.isActive) {
    return (
      <DropdownMenuItem className={ITEM} onSelect={() => onAction('reactivate', member)}>
        <RotateCcw aria-hidden="true" />
        Reactivate
      </DropdownMenuItem>
    )
  }
  return (
    <DropdownMenuItem variant="destructive" className={ITEM} onSelect={() => onAction('deactivate', member)}>
      <Ban aria-hidden="true" />
      Deactivate
    </DropdownMenuItem>
  )
}
