'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import PersonAvatar from '@/app/_components/shared/PersonAvatar'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { apiMessageOf, useUpdateStaff } from '@/hooks/use-staff-actions'
import { ROLE_LABELS, type StaffRole } from '@/lib/auth'
import { CHANGE_ROLES, movesOffLeads, type StaffMember } from '@/lib/staff'
import { zodResolver } from '@hookform/resolvers/zod'
import { TriangleAlert } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SHEET_DIALOG } from '@/lib/utils'

const roleSchema = z.object({ role: z.enum(['super_admin', 'admin', 'sales', 'operations', 'accounts']) })
type RoleValues = z.infer<typeof roleSchema>

const ROLE_OPTIONS = CHANGE_ROLES.map((role) => ({ value: role.value, label: role.label, line: role.description }))

type RoleDialogProps = { open: boolean; member: StaffMember; onOpenChange: (open: boolean) => void }

/**
 * "Change role" (spec M2-06 AC-8): the five roles with their lines, the current one picked; "Save role" sends only the
 * new role. Moving someone who holds leads to Operations or Accounts warns that the API unassigns their open leads.
 */
const RoleDialog = ({ open, member, onOpenChange }: RoleDialogProps) => {
  const update = useUpdateStaff(member.id)
  const form = useForm<RoleValues>({ resolver: zodResolver(roleSchema), values: { role: member.role } })
  const role = useWatch({ control: form.control, name: 'role' }) as StaffRole
  const failure = update.isError && (apiMessageOf(update.error) ?? 'We could not change the role. Try again.')

  const submit = form.handleSubmit((values) => {
    update.mutate(
      { role: values.role },
      {
        onSuccess: (changed) => {
          toast.success('Role changed', { description: `${changed.name} is now ${ROLE_LABELS[changed.role]}.` })
          onOpenChange(false)
        },
      },
    )
  })
  const openChange = (next: boolean) => {
    if (update.isPending) return
    if (!next) update.reset()
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className={SHEET_DIALOG}>
        <div>
          <DialogTitle className="text-h3">Change role</DialogTitle>
          <DialogDescription className="mt-1 text-muted-foreground">
            The new role applies the next time they open a page.
          </DialogDescription>
        </div>
        <p className="flex items-center gap-3 rounded-xl bg-muted p-3">
          <PersonAvatar person={member} />
          <span>
            <span className="block font-semibold">{member.name}</span>
            <span className="block text-sm text-muted-foreground">Now {ROLE_LABELS[member.role]}</span>
          </span>
        </p>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <ChoiceField legend="Role" variant="list" options={ROLE_OPTIONS} inputProps={form.register('role')} />
          {movesOffLeads(member.role, role) && (
            <p className="flex items-start gap-2 rounded-md bg-warning/10 p-3 text-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
              Moving someone to Operations or Accounts unassigns their open leads.
            </p>
          )}
          {failure && <FormAlert>{failure}</FormAlert>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" disabled={update.isPending} onClick={() => openChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={role === member.role || update.isPending}
              aria-busy={update.isPending || undefined}
            >
              {update.isPending ? 'Saving' : 'Save role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default RoleDialog
