'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import type { LeadFields } from '@/hooks/use-lead-form'
import type { FormEventHandler } from 'react'

import CustomerCard from './CustomerCard'
import LeadCard, { type FormPerson, type LeadFormMode } from './LeadCard'
import RequestCard from './RequestCard'

type LeadFormProps = {
  fields: LeadFields
  submit: FormEventHandler<HTMLFormElement>
  isPending: boolean
  mode: LeadFormMode
  me: FormPerson
  isWebsite?: boolean
  cancelHref: string
}

const FORM_NAME = { new: 'Add lead', edit: 'Edit details' }

/**
 * The staff lead form (spec M4-02 AC-2 to AC-8, mockup `m4-02`): Customer and Request on the left, the Lead card with
 * the buttons on the right from 1280 px; below that the cards stack Customer, Lead, Request.
 */
const LeadForm = ({ fields, submit, isPending, mode, me, isWebsite = false, cancelHref }: LeadFormProps) => {
  const hasErrors = Object.keys(fields.form.formState.errors).length > 0
  return (
    <>
      {hasErrors && <FormAlert className="mt-6">Please check the marked fields.</FormAlert>}
      <form
        aria-label={FORM_NAME[mode]}
        onSubmit={submit}
        noValidate
        className="mt-6 grid items-start gap-6 xl:grid-cols-end-96"
      >
        <div className="xl:col-start-1">
          <CustomerCard fields={fields} />
        </div>
        <LeadCard
          fields={fields}
          mode={mode}
          me={me}
          isPending={isPending}
          isWebsite={isWebsite}
          cancelHref={cancelHref}
        />
        <div className="xl:col-start-1">
          <RequestCard fields={fields} />
        </div>
      </form>
    </>
  )
}

export default LeadForm
