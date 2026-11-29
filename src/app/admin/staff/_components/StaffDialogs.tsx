'use client'

import type { StaffMember } from '@/lib/staff'

import InviteDialog from './InviteDialog'
import RoleDialog from './RoleDialog'
import StaffConfirm, { type ConfirmAction } from './StaffConfirm'

/** The dialog the page shows: inviting, a role change, or one of the confirms (spec M2-06 AC-6 to AC-10). */
export type StaffDialog = { kind: 'invite' } | { kind: 'role'; member: StaffMember } | ConfirmAction

/** The last dialog asked for, and whether it is open; it stays filled while it closes, so it can fade out. */
export type DialogState = { dialog: StaffDialog; open: boolean } | null

type StaffDialogsProps = { state: DialogState; onClose: () => void }

const StaffDialogs = ({ state, onClose }: StaffDialogsProps) => {
  const dialog = state?.dialog
  const isOpen = (kind: StaffDialog['kind']) => Boolean(state?.open && dialog?.kind === kind)
  const openChange = (next: boolean) => {
    if (!next) onClose()
  }

  return (
    <>
      <InviteDialog open={isOpen('invite')} onOpenChange={openChange} />
      {dialog?.kind === 'role' && (
        <RoleDialog key={dialog.member.id} open={isOpen('role')} member={dialog.member} onOpenChange={openChange} />
      )}
      {dialog && dialog.kind !== 'invite' && dialog.kind !== 'role' && (
        <StaffConfirm open={Boolean(state?.open)} action={dialog} onOpenChange={openChange} />
      )}
    </>
  )
}

export default StaffDialogs
