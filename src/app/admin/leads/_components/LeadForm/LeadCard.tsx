'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import { Button } from '@/app/_components/ui/button'
import { useStaffOptions } from '@/hooks/use-staff-options'
import { LEAD_SOURCE_LABELS } from '@/lib/leads'
import { LoaderCircle } from 'lucide-react'
import Link from 'next/link'

import { type FieldsProps, FormCombo } from './FormParts'

export type LeadFormMode = 'new' | 'edit'
export type FormPerson = { id: string; name: string; canAssign: boolean }

const SOURCE_OPTIONS = (['whatsapp', 'call', 'walk_in', 'facebook', 'instagram'] as const).map((value) => ({
  value,
  label: LEAD_SOURCE_LABELS[value],
}))

const COPY = {
  new: { line: 'Where it came from and who follows it up.', label: 'Add lead', busy: 'Adding the lead' },
  edit: { line: 'Where it came from.', label: 'Save changes', busy: 'Saving changes' },
}

type LeadCardProps = FieldsProps & {
  mode: LeadFormMode
  me: FormPerson
  isPending: boolean
  /** A website lead keeps Website (spec M4-02 AC-7). */
  isWebsite: boolean
  cancelHref: string
}

/** "Assigned to" for admins on Add lead (AC-3); sales get a line; Edit details sends you to the lead page. */
const Assignee = ({ fields, mode, me }: FieldsProps & { mode: LeadFormMode; me: FormPerson }) => {
  const staff = useStaffOptions(me.canAssign && mode === 'new')
  if (mode === 'edit') {
    return (
      <p className="text-sm text-muted-foreground">Status and who it is assigned to change on the lead&apos;s page.</p>
    )
  }
  if (!me.canAssign) return <p className="text-sm text-muted-foreground">Leads you add are assigned to you.</p>
  const options = [
    { value: '', label: 'Unassigned' },
    { value: me.id, label: `Me (${me.name})` },
    ...staff.filter((person) => person.id !== me.id).map((person) => ({ value: person.id, label: person.name })),
  ]
  return (
    <FormCombo
      form={fields.form}
      name="assignee"
      label="Assigned to"
      description="Leave it unassigned, or pick who follows it up."
      options={options}
    />
  )
}

/** The Lead card (spec M4-02 UI states): source, assignee and the buttons; from 1280 px it stays in view. */
const LeadCard = ({ fields, mode, me, isPending, isWebsite, cancelHref }: LeadCardProps) => {
  const { form } = fields
  const copy = COPY[mode]
  return (
    <section
      aria-labelledby="lead-lead-title"
      className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6 xl:sticky xl:top-header-offset xl:col-start-2 xl:row-span-2 xl:row-start-1"
    >
      <div>
        <h2 id="lead-lead-title" className="font-sans text-base font-semibold">
          Lead
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{copy.line}</p>
      </div>
      {isWebsite && (
        <div>
          <p className="text-sm font-semibold">Source</p>
          <p className="mt-1 text-sm">Website</p>
          <p className="mt-1 text-sm text-muted-foreground">A website lead keeps Website.</p>
        </div>
      )}
      {!isWebsite && (
        <ChoiceField
          legend="Source"
          required
          options={SOURCE_OPTIONS}
          error={form.formState.errors.source?.message}
          inputProps={form.register('source')}
        />
      )}
      <Assignee fields={fields} mode={mode} me={me} />
      <div className="flex flex-col gap-3">
        <Button type="submit" size="lg" disabled={isPending} aria-busy={isPending || undefined}>
          {isPending && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {isPending && copy.busy}
          {!isPending && copy.label}
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={cancelHref}>Cancel</Link>
        </Button>
      </div>
    </section>
  )
}

export default LeadCard
