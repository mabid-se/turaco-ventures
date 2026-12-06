'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import { QUOTE_NEED_ITEMS } from '@/lib/constants'
import type { LeadRequestType } from '@/lib/lead-form'
import { BedDouble, Bus, MessageCircleQuestion, Route } from 'lucide-react'
import type { ComponentType } from 'react'
import { useWatch } from 'react-hook-form'

import { type FieldsProps } from './FormParts'
import { GeneralFields, HotelFields, TransportFields } from './ItemFields'
import TripFields from './TripFields'

const ICONS = { trip: Route, hotel: BedDouble, transport: Bus, general: MessageCircleQuestion }

const TYPE_OPTIONS = [
  ...QUOTE_NEED_ITEMS,
  { value: 'general' as const, name: 'Something else', line: 'A question or a plan not yet clear' },
].map((item) => {
  const Icon = ICONS[item.value]
  return { value: item.value, label: item.name, line: item.line, icon: <Icon className="size-5" aria-hidden="true" /> }
})

const TYPE_FIELDS: Record<LeadRequestType, ComponentType<FieldsProps>> = {
  trip: TripFields,
  hotel: HotelFields,
  transport: TransportFields,
  general: GeneralFields,
}

/** The Request card (spec M4-02 UI states): the type, that type's website quote fields and the customer's words. */
const RequestCard = ({ fields }: FieldsProps) => {
  const { form } = fields
  const requestType = useWatch({ control: form.control, name: 'requestType' })
  const Fields = TYPE_FIELDS[requestType]
  return (
    <section aria-labelledby="lead-request-title" className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <h2 id="lead-request-title" className="font-sans text-base font-semibold">
        Request
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Pick the type, then fill in what the customer told you. Everything here can wait.
      </p>
      <div className="mt-5 flex flex-col gap-6">
        <ChoiceField
          legend="Request type"
          variant="card"
          required
          options={TYPE_OPTIONS}
          inputProps={form.register('requestType')}
        />
        <Fields fields={fields} />
        <TextareaField
          label="What the customer said"
          rows={4}
          placeholder="Budget, special requests, anything we should know"
          error={form.formState.errors.notes?.message}
          {...form.register('notes')}
        />
      </div>
    </section>
  )
}

export default RequestCard
