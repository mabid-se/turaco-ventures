'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Combobox } from '@/app/_components/shared/form/ComboboxField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import LinesField from '@/app/_components/shared/form/LinesField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { MAX_PLAN_LINES } from '@/lib/quotation-plan'
import { CircleAlert, CircleCheck, Copy, RotateCw } from 'lucide-react'
import { Controller } from 'react-hook-form'

import { CountField } from './BuilderFields'

type PlanProps = { builder: QuotationBuilderState }

const FAILURES = {
  'not-found': { title: 'Trip not found', line: 'It may be archived. Your plan has not changed; choose another trip.' },
  failed: { title: "We could not load this trip's plan", line: 'Your plan has not changed.' },
}

/** What came of "Copy the trip" (mockup m4-03): copied, not found, or not loaded with "Try again". */
const CopyResult = ({ copy }: { copy: QuotationBuilderState['plan']['copy'] }) => {
  if (copy.status === 'idle' || copy.status === 'loading') return null
  if (copy.status === 'copied')
    return (
      <p
        role="status"
        className="flex items-start gap-2 text-sm text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
      >
        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
        {`Copied from ${copy.title}. Change what you need; it is saved with the quotation.`}
      </p>
    )
  const { title, line } = FAILURES[copy.status]
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/40 bg-card p-3 text-sm text-destructive transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-1">{line}</p>
        {copy.status === 'failed' && (
          <Button type="button" variant="outline" size="sm" className="mt-3 text-foreground" onClick={copy.copy}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        )}
      </div>
    </div>
  )
}

/** "Start from a trip" (spec M9-10 AC-2, AC-3): copies a trip into the plan, asking first when there is one. */
export const StartFromTrip = ({ builder }: PlanProps) => {
  const { copy } = builder.plan
  const isLoading = copy.status === 'loading'
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
      <FieldFrame
        label="Start from a trip (optional)"
        description="Fills in the title, departure city, days and lists. Adults, children and services stay as they are."
      >
        {(control) => (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Combobox
              label="Start from a trip (optional)"
              options={copy.options}
              placeholder="Choose a trip"
              value={copy.tripId}
              onChange={copy.pick}
              control={control}
              className="sm:flex-1"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isLoading || !copy.tripId}
              aria-busy={isLoading || undefined}
              onClick={copy.copy}
            >
              <Copy aria-hidden="true" />
              {(isLoading && 'Copying') || 'Copy the trip'}
            </Button>
          </div>
        )}
      </FieldFrame>
      <CopyResult copy={copy} />
      <ConfirmDialog
        open={copy.replacing !== null}
        onOpenChange={(open) => !open && copy.cancelReplace()}
        title="Replace the plan?"
        description={`The title, departure city, days and lists you have now are replaced by a copy of ${copy.replacing ?? 'the trip'}. Adults, children and services stay as they are.`}
        confirmLabel="Replace the plan"
        onConfirm={copy.replace}
      />
    </div>
  )
}

/** The title, departure city and people (spec M9-10 AC-1, Form rules). */
export const PeopleFields = ({ builder }: PlanProps) => (
  <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
    <div className="sm:col-span-2">
      <TextField
        label="Title (optional)"
        description={'The heading the customer sees. Empty: "Quotation" and its number.'}
        placeholder="For example 5-Day Family Trip to Naran"
        maxLength={120}
        autoComplete="off"
        error={builder.errorOf('title')}
        {...builder.form.register('title')}
      />
    </div>
    <div className="sm:col-span-2">
      <TextField
        label="Departure city (optional)"
        placeholder="For example Islamabad"
        maxLength={80}
        autoComplete="off"
        error={builder.errorOf('departureCity')}
        {...builder.form.register('departureCity')}
      />
    </div>
    <CountField builder={builder} name="adults" label="Adults (optional)" min={1} />
    <CountField builder={builder} name="children" label="Children (optional)" />
    <p className="text-sm text-muted-foreground sm:col-span-2">
      A new quotation starts with the numbers of the lead. The customer sees them beside the total; clear them to show
      no persons.
    </p>
  </div>
)

const LISTS = [
  { name: 'included', other: 'excluded', legend: 'Included (optional)', placeholder: 'Breakfast and dinner' },
  { name: 'excluded', other: 'included', legend: 'Not included (optional)', placeholder: 'Lunch and snacks' },
] as const

/** The included and not included lines, 40 together (spec M9-10 AC-1, Form rules). */
export const PlanLines = ({ builder }: PlanProps) => {
  const { values, form, errorOf } = builder
  return (
    <div className="flex flex-col gap-6">
      {LISTS.map(({ name, other, legend, placeholder }) => (
        <Controller
          key={name}
          control={form.control}
          name={name}
          render={({ field }) => (
            <LinesField
              legend={legend}
              addLabel="Add a line"
              placeholder={`For example ${placeholder}`}
              max={MAX_PLAN_LINES - values[other].length}
              maxLength={200}
              count=""
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errorOf(`${name}.${index}`))}
              // The list takes the focus of a marked line (AC-7).
              ref={(list) =>
                field.ref({ focus: () => list?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus() })
              }
            />
          )}
        />
      ))}
      <p className="text-sm text-muted-foreground">
        {`${values.included.length + values.excluded.length} of ${MAX_PLAN_LINES} lines in the two lists. With no Included line, the customer sees the names of the services.`}
      </p>
    </div>
  )
}
