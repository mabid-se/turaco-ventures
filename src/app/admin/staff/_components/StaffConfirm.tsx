'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { apiMessageOf, useCancelInvite, useUpdateStaff } from '@/hooks/use-staff-actions'
import { ROLE_LABELS } from '@/lib/auth'
import { holdsLeads, type StaffInvite, type StaffMember } from '@/lib/staff'
import { toast } from 'sonner'

export type ConfirmAction =
  { kind: 'deactivate' | 'reactivate'; member: StaffMember } | { kind: 'cancel'; invite: StaffInvite }

type Texts = {
  title: string
  description: string
  body: string
  cancelLabel: string
  confirmLabel: string
  pendingLabel: string
  failure: string
  destructive: boolean
}

/** The mockup's words for each confirm (spec M2-06 UI states); lead sentences only for people who hold leads. */
function textsOf(action: ConfirmAction): Texts {
  if (action.kind === 'cancel') {
    return {
      title: 'Cancel this invite?',
      description: 'The link stops working.',
      body: `The invite for ${action.invite.email} stops working at once. You can send a new invite later.`,
      cancelLabel: 'Keep invite',
      confirmLabel: 'Cancel invite',
      pendingLabel: 'Cancelling',
      failure: 'We could not cancel the invite. Try again.',
      destructive: true,
    }
  }
  const { name, role } = action.member
  const leads = holdsLeads(role)
  if (action.kind === 'reactivate') {
    return {
      title: `Reactivate ${name}?`,
      description: 'They can sign in again.',
      body: [
        `${name} can sign in again with their ${ROLE_LABELS[role]} role.`,
        leads && 'Leads they had before are not given back.',
      ]
        .filter(Boolean)
        .join(' '),
      cancelLabel: 'Cancel',
      confirmLabel: 'Reactivate',
      pendingLabel: 'Reactivating',
      failure: 'We could not reactivate this account. Try again.',
      destructive: false,
    }
  }
  return {
    title: `Deactivate ${name}?`,
    description: 'Deactivating signs them out everywhere.',
    body: [
      `${name} is signed out at once and cannot sign in until you reactivate them.`,
      leads && 'Their open leads become unassigned, so an admin can give them to someone else.',
    ]
      .filter(Boolean)
      .join(' '),
    cancelLabel: 'Keep active',
    confirmLabel: 'Deactivate',
    pendingLabel: 'Deactivating',
    failure: 'We could not deactivate this account. Try again.',
    destructive: true,
  }
}

type StaffConfirmProps = { open: boolean; action: ConfirmAction; onOpenChange: (open: boolean) => void }

/**
 * Deactivate, reactivate and cancel invite (spec M2-06 AC-9, AC-10): one confirm, one request, then a toast and the
 * dialog closes. A 404 or 409 shows the API's message; any other failure the mockup's line. The dialog stays open.
 */
const StaffConfirm = ({ open, action, onOpenChange }: StaffConfirmProps) => {
  const update = useUpdateStaff(action.kind === 'cancel' ? '' : action.member.id)
  const cancel = useCancelInvite(action.kind === 'cancel' ? action.invite.id : '')
  const mutation = action.kind === 'cancel' ? cancel : update
  const texts = textsOf(action)
  const failure = mutation.isError ? (apiMessageOf(mutation.error) ?? texts.failure) : undefined

  const done = (title: string, description?: string) => {
    toast.success(title, { description })
    onOpenChange(false)
  }
  const confirm = () => {
    if (action.kind === 'cancel') {
      cancel.mutate(undefined, { onSuccess: () => done('Invite cancelled', 'The link no longer works.') })
      return
    }
    const { name } = action.member
    if (action.kind === 'deactivate') {
      update.mutate(
        { isActive: false },
        { onSuccess: () => done(`${name} deactivated`, 'They were signed out everywhere.') },
      )
      return
    }
    update.mutate({ isActive: true }, { onSuccess: () => done(`${name} reactivated`) })
  }
  const openChange = (next: boolean) => {
    if (!next) mutation.reset()
    onOpenChange(next)
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={openChange}
      title={texts.title}
      description={texts.description}
      cancelLabel={texts.cancelLabel}
      confirmLabel={texts.confirmLabel}
      pendingLabel={texts.pendingLabel}
      destructive={texts.destructive}
      isPending={mutation.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {texts.body}
    </ConfirmDialog>
  )
}

export default StaffConfirm
