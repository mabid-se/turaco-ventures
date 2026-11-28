'use client'

import ComboboxField, { type ComboOptions } from '@/app/_components/shared/form/ComboboxField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { type LeadDetail, type LeadUpdate, useLeadUpdate } from '@/hooks/use-lead-detail'
import { useStaffOptions } from '@/hooks/use-staff-options'
import { ApiError } from '@/lib/api'
import { canAssignLeads, type Role } from '@/lib/auth'
import { FINISHED_LEAD_STATUSES, LEAD_STATUS_ITEMS, type LeadStatus, OPEN_LEAD_STATUSES } from '@/lib/leads'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

export type Me = { id: string; name: string; role: Role }

type UpdateValues = { status: LeadStatus; assignee: string }

const group = (label: string, statuses: readonly LeadStatus[]) => ({
  label,
  options: statuses.map((status) => ({ value: status, label: LEAD_STATUS_ITEMS[status].label })),
})
const STATUS_OPTIONS: ComboOptions = [group('Open', OPEN_LEAD_STATUSES), group('Finished', FINISHED_LEAD_STATUSES)]

const ME_HINT = 'We picked you, because a lead after New needs someone assigned. You can choose someone else.'
const FIELD_OF: Record<string, keyof UpdateValues> = { status: 'status', assignedToId: 'assignee' }

const valuesOf = (lead: LeadDetail): UpdateValues => ({ status: lead.status, assignee: lead.assignedTo?.id ?? '' })

/** "No changes yet", "1 change: status" or "2 changes: status and assigned to". */
function changesLine(changed: string[]) {
  if (changed.length === 0) return 'No changes yet'
  return `${changed.length} ${changed.length === 1 ? 'change' : 'changes'}: ${changed.join(' and ')}`
}

/**
 * Status and assignee, saved only with Save, in one request with only the changed fields (spec M2-05 AC-11 to
 * AC-13). An admin who moves an unassigned lead past New gets "Me" picked, because the API refuses such a lead
 * with nobody assigned (API M2-08). Sales see who holds the lead as text and change only the status.
 */
const LeadUpdateCard = ({ lead, me }: { lead: LeadDetail; me: Me }) => {
  const canAssign = canAssignLeads(me.role)
  const staff = useStaffOptions(canAssign)
  const update = useLeadUpdate(lead.id)
  const form = useForm<UpdateValues>({ values: valuesOf(lead), resetOptions: { keepDirtyValues: false } })
  const { status, assignee } = useWatch({ control: form.control })
  const initial = valuesOf(lead)
  const changed = [status !== initial.status && 'status', canAssign && assignee !== initial.assignee && 'assigned to']
  const changes = changed.filter((item): item is string => Boolean(item))
  const mePicked = canAssign && !lead.assignedTo && assignee === me.id && status !== 'new'

  const people = new Map([[me.id, `Me (${me.name})`]])
  for (const person of [...staff, ...(lead.assignedTo ? [lead.assignedTo] : [])]) {
    if (!people.has(person.id)) people.set(person.id, person.name)
  }
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...[...people].map(([value, label]) => ({ value, label })),
  ]

  const pickStatus = (next: LeadStatus) => {
    form.setValue('status', next)
    if (canAssign && !lead.assignedTo && next !== 'new' && form.getValues('assignee') === '') {
      form.setValue('assignee', me.id)
    }
  }

  const submit = form.handleSubmit((values) => {
    const body: LeadUpdate = {}
    if (values.status !== initial.status) body.status = values.status
    if (canAssign && values.assignee !== initial.assignee) {
      // The API's openapi.json types `assignedToId` as an object; it takes a user id or null (API follow-up logged).
      body.assignedToId = (values.assignee || null) as unknown as LeadUpdate['assignedToId']
    }
    update.mutate(body, {
      onSuccess: () => toast.success('Lead updated', { description: savedLine(body, values, me, people) }),
      onError: (error) => {
        const fields = error instanceof ApiError ? Object.entries(error.fieldErrors) : []
        for (const [field, message] of fields) {
          if (FIELD_OF[field]) form.setError(FIELD_OF[field], { message })
        }
      },
    })
  })

  const errors = form.formState.errors
  const failed =
    update.isError && !(update.error instanceof ApiError && Object.keys(update.error.fieldErrors).length > 0)

  return (
    <section
      aria-labelledby="lead-update-title"
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm"
    >
      <h2 id="lead-update-title" className="font-sans text-base font-semibold">
        Update lead
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Changes are saved only when you press Save.</p>
      <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
        {failed && (
          <FormAlert>
            <strong className="block font-semibold">We could not save the changes</strong>
            Your changes are still in the form. Check your connection and press Save again.
          </FormAlert>
        )}
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <ComboboxField
              label="Status"
              options={STATUS_OPTIONS}
              value={field.value}
              onChange={(value) => pickStatus(value as LeadStatus)}
              ref={field.ref}
              error={errors.status?.message}
            />
          )}
        />
        {canAssign && (
          <Controller
            control={form.control}
            name="assignee"
            render={({ field }) => (
              <ComboboxField
                label="Assigned to"
                options={assigneeOptions}
                value={field.value}
                onChange={field.onChange}
                ref={field.ref}
                error={errors.assignee?.message}
                description={mePicked ? ME_HINT : undefined}
              />
            )}
          />
        )}
        {!canAssign && <SalesHolder lead={lead} me={me} />}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {changesLine(changes)}
          </p>
          <Button type="submit" disabled={changes.length === 0 || update.isPending}>
            {update.isPending && 'Saving'}
            {!update.isPending && 'Save'}
          </Button>
        </div>
      </form>
    </section>
  )
}

const SalesHolder = ({ lead, me }: { lead: LeadDetail; me: Me }) => {
  const holder = lead.assignedTo?.id === me.id ? 'Assigned to you' : (lead.assignedTo?.name ?? 'Unassigned')
  return <p className="text-sm font-semibold">{holder}</p>
}

/** The toast line: "Assigned to you. Status In discussion." */
function savedLine(body: LeadUpdate, values: UpdateValues, me: Me, people: Map<string, string>) {
  const parts: string[] = []
  if ('assignedToId' in body) {
    if (!values.assignee) parts.push('Unassigned')
    else parts.push(values.assignee === me.id ? 'Assigned to you' : `Assigned to ${people.get(values.assignee)}`)
  }
  if (body.status) parts.push(`Status ${LEAD_STATUS_ITEMS[body.status].label}`)
  return `${parts.join('. ')}.`
}

export default LeadUpdateCard
