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
import { initialsOf } from '@/lib/utils'
import { Ban, Ellipsis, RotateCcw, Shield } from 'lucide-react'
import Image from 'next/image'

/**
 * The invite and role dialogs: a bottom sheet on phones, centred from 640 px; they grow in, and do not move with
 * reduced motion (spec M2-06 AC-12, DESIGN.md "Motion").
 */
export const SHEET_DIALOG =
  'inset-x-0 top-auto bottom-0 flex max-h-viewport-xl max-w-none translate-y-0 flex-col gap-4 overflow-y-auto rounded-t-2xl rounded-b-none border bg-card p-5 text-base text-card-foreground shadow-lg ring-0 duration-300 ease-out motion-reduce:animate-none sm:inset-x-4 sm:top-1/2 sm:bottom-auto sm:max-h-viewport-lg sm:max-w-lg sm:-translate-y-1/2 sm:rounded-2xl'

/** What a row menu asks for (spec M2-06 UI states "Row menu"). */
export type MemberAction = 'role' | 'deactivate' | 'reactivate'

/**
 * The person's photo (their Google or Facebook picture, API M2-14), or their initials. The photo is small and from
 * outside hosts, so it is shown as it is (`unoptimized`); the name next to it says who it is, so the image is silent.
 */
export const PersonAvatar = ({ member, size = 'sm' }: { member: StaffMember; size?: 'sm' | 'md' }) => {
  if (member.image) {
    return (
      <Image
        src={member.image}
        alt=""
        width={40}
        height={40}
        unoptimized
        data-size={size}
        className="size-9 shrink-0 rounded-full object-cover data-[size=md]:size-10"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      data-size={size}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground data-[size=md]:size-10 data-[size=md]:text-sm"
    >
      {initialsOf(member.name)}
    </span>
  )
}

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
