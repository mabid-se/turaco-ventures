'use client'

import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import SwitchCard from '@/app/admin/_components/FormPage/SwitchCard'
import TicksField from '@/app/admin/trips/_components/TicksField'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { dayFactsLine, MAX_PLAN_DAYS } from '@/lib/quotation-plan'
import { MEAL_OPTIONS } from '@/lib/trip-content'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react'
import { Controller } from 'react-hook-form'

type DaysProps = { builder: QuotationBuilderState }
type DayProps = DaysProps & { index: number }

/** An open day's fields (spec M9-10 AC-4, Form rules) and its buttons. */
const DayFields = ({ builder, index }: DayProps) => {
  const { form, errorOf, plan } = builder
  return (
    <>
      <div className="sm:col-span-2">
        <TextField
          label="Title"
          required
          placeholder="For example Islamabad to Naran"
          maxLength={120}
          autoComplete="off"
          error={errorOf(`days.${index}.title`)}
          {...form.register(`days.${index}.title`)}
        />
      </div>
      <div className="sm:col-span-2">
        <TextareaField
          label="Details (optional)"
          description={'Start a line with "- " to make it a bullet.'}
          rows={6}
          maxLength={8000}
          error={errorOf(`days.${index}.details`)}
          {...form.register(`days.${index}.details`)}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={form.control}
          name={`days.${index}.meals`}
          render={({ field }) => (
            <TicksField
              legend="Meals included (optional)"
              required={false}
              options={MEAL_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>
      <TextField
        label="Night in (optional)"
        placeholder="For example Naran"
        maxLength={80}
        autoComplete="off"
        error={errorOf(`days.${index}.overnightPlace`)}
        {...form.register(`days.${index}.overnightPlace`)}
      />
      <TextField
        label="Travel time (optional)"
        placeholder="For example About 7 hours"
        maxLength={80}
        autoComplete="off"
        error={errorOf(`days.${index}.travelTime`)}
        {...form.register(`days.${index}.travelTime`)}
      />
      <div className="flex flex-wrap items-center gap-2 border-t pt-4 sm:col-span-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => plan.moveDay(index, index - 1)}
        >
          <ArrowUp aria-hidden="true" />
          Move up
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={index === plan.days.length - 1}
          onClick={() => plan.moveDay(index, index + 1)}
        >
          <ArrowDown aria-hidden="true" />
          Move down
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto text-destructive hover:text-destructive"
          onClick={() => plan.removeDay(index)}
        >
          <Trash2 aria-hidden="true" />
          Delete day
        </Button>
      </div>
    </>
  )
}

/** One day as a row that opens (mockup m4-03): its number, title and facts; open, its fields. */
const DayItem = ({ builder, index }: DayProps) => {
  const { values, plan } = builder
  const day = values.days[index]
  if (!day) return null
  const isOpen = plan.openDay === index
  const panelId = `plan-day-${index}`
  const title = day.title.trim()
  return (
    <li className="rounded-xl border bg-card transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => plan.setOpenDay(isOpen ? null : index)}
        className="group flex min-h-16 w-full items-center gap-3 rounded-xl px-4 py-3 text-left hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-none"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-secondary-foreground tabular-nums">
          <span>
            <span className="sr-only">Day</span> {index + (values.startsNightBefore ? 0 : 1)}
          </span>
        </span>{' '}
        <span className="min-w-0 flex-1">
          <span data-empty={!title} className="block truncate font-semibold data-[empty=true]:text-destructive">
            {title || 'No title'}
          </span>{' '}
          <span className="block text-sm text-muted-foreground">{dayFactsLine(day)}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </button>
      {isOpen && (
        <div
          id={panelId}
          className="grid gap-x-4 gap-y-5 border-t p-4 transition-opacity duration-300 motion-reduce:transition-none sm:grid-cols-2 starting:opacity-0"
        >
          <DayFields builder={builder} index={index} />
        </div>
      )}
    </li>
  )
}

/** The days of the plan (spec M9-10 AC-4): the Day 0 switch, the days, one open at a time, and "Add a day". */
const PlanDays = ({ builder }: DaysProps) => {
  const { days, addDay } = builder.plan
  return (
    <div className="flex flex-col gap-3">
      <SwitchCard
        id="plan-night-before"
        label="Starts the night before (Day 0)"
        hint="For a trip that leaves at night: the first day is Day 0."
        {...builder.form.register('startsNightBefore')}
      />
      {days.length === 0 && (
        <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
          No days yet. Copy a trip, or add the days yourself.
        </p>
      )}
      <ol aria-label="Days of the plan" className="flex flex-col gap-3 empty:hidden">
        {days.map((day, index) => (
          <DayItem key={day.id} builder={builder} index={index} />
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={days.length >= MAX_PLAN_DAYS} onClick={addDay}>
          <Plus aria-hidden="true" />
          Add a day
        </Button>
        <p className="text-sm text-muted-foreground">{`${days.length} of ${MAX_PLAN_DAYS} days`}</p>
      </div>
    </div>
  )
}

export default PlanDays
