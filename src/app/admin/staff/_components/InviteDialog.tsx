'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { useInviteStaff } from '@/hooks/use-staff-actions'
import { ApiError } from '@/lib/api'
import { emailRule } from '@/lib/auth/rules'
import { INVITE_ROLES } from '@/lib/staff'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { SHEET_DIALOG } from '@/lib/utils'

import InviteSent from './InviteSent'

const inviteSchema = z.object({
  email: emailRule('Enter an email address like name@example.com').pipe(z.string().max(254)),
  role: z.enum(['admin', 'sales', 'operations', 'accounts']),
})
type InviteValues = z.infer<typeof inviteSchema>

const EMPTY: InviteValues = { email: '', role: 'sales' }
const ROLE_OPTIONS = INVITE_ROLES.map((role) => ({ value: role.value, label: role.label, line: role.description }))

type InviteDialogProps = { open: boolean; onOpenChange: (open: boolean) => void }

/**
 * "Invite staff" (spec M2-06 AC-6, AC-7): an email and one of four roles (Q4 A), checked before sending; one request,
 * then the sent panel with the link. A 409 shows under Email; any other failure keeps the form as it is.
 */
const InviteDialog = ({ open, onOpenChange }: InviteDialogProps) => {
  const invite = useInviteStaff()
  const form = useForm<InviteValues>({ resolver: zodResolver(inviteSchema), defaultValues: EMPTY })
  const { errors } = form.formState
  const failed = invite.isError && !(invite.error instanceof ApiError && invite.error.status === 409)

  const submit = form.handleSubmit((values) => {
    invite.mutate(values, {
      onError: (error) => {
        if (!(error instanceof ApiError)) return
        if (error.status === 409) form.setError('email', { message: error.message })
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (field === 'email' || field === 'role') form.setError(field, { message })
        }
      },
    })
  })
  const openChange = (next: boolean) => {
    if (invite.isPending) return
    if (!next) {
      form.reset(EMPTY)
      invite.reset()
    }
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className={SHEET_DIALOG}>
        <div>
          <DialogTitle className="text-h3">Invite staff</DialogTitle>
          <DialogDescription className="mt-1 text-muted-foreground">
            They get an email with a link to set their name and password.
          </DialogDescription>
        </div>
        {invite.data && <InviteSent invite={invite.data} onDone={() => openChange(false)} />}
        {!invite.data && (
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <TextField
              label="Email"
              type="email"
              autoComplete="off"
              placeholder="name@example.com"
              maxLength={254}
              required
              error={errors.email?.message}
              {...form.register('email')}
            />
            <ChoiceField legend="Role" variant="list" options={ROLE_OPTIONS} inputProps={form.register('role')} />
            <p className="text-sm text-muted-foreground">
              We email the invite. The link works for 7 days, and only the super admin can invite an admin.
            </p>
            {failed && <FormAlert>We could not send the invite. Check your connection and try again.</FormAlert>}
            <DialogFooter className="gap-2">
              <Button type="button" variant="ghost" disabled={invite.isPending} onClick={() => openChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={invite.isPending} aria-busy={invite.isPending || undefined}>
                {invite.isPending ? 'Sending' : 'Send invite'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default InviteDialog
