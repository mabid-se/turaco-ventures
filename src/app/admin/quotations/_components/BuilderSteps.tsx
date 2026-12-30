'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { QUOTATION_TYPES } from '@/lib/quotation-builder'
import { planSummary } from '@/lib/quotation-plan'
import { type BuilderStep, detailsSummary, discountSummary, servicesSummary } from '@/lib/quotation-steps'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { BuilderDate, MoneyField } from './BuilderFields'

type StepProps = { builder: QuotationBuilderState }

const STEP_TITLES: Record<BuilderStep, string> = {
  details: 'Details',
  services: 'Services',
  plan: 'Plan',
  discount: 'Discount and notes',
}

/** The four steps with the closed ones' summaries (spec M4-03 AC-3, from 1024 px). */
export const StepsNav = ({ builder }: StepProps) => {
  const { values, totals } = builder
  const summaries: Record<BuilderStep, string> = {
    details: detailsSummary(values),
    services: servicesSummary(values.services.length, totals.answer?.subtotal ?? null),
    plan: planSummary(values),
    discount: discountSummary(values.discount),
  }
  return (
    <nav aria-label="Quotation steps">
      <ol className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
        {(Object.keys(STEP_TITLES) as BuilderStep[]).map((step, index) => (
          <li key={step}>
            <button
              type="button"
              aria-pressed={builder.step === step}
              onClick={() => builder.setStep(step)}
              className="group flex min-h-11 w-full items-start gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary/10"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground">
                {index + 1}
              </span>{' '}
              <span className="min-w-0">
                <span className="block font-semibold">{STEP_TITLES[step]}</span>{' '}
                <span className="block truncate text-sm text-muted-foreground">{summaries[step]}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

type SectionProps = {
  id: string
  title: string
  hint?: string
  children: ReactNode
  next?: { label: string; onClick: () => void }
}

/** One step's panel, named by its h2. */
export const StepSection = ({ id, title, hint, children, next }: SectionProps) => (
  <section
    aria-labelledby={id}
    className="flex flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
  >
    <h2 id={id} className="text-h3">
      {title}
    </h2>
    {hint && <p className="-mt-3 text-sm text-muted-foreground">{hint}</p>}
    {children}
    {next && (
      <Button type="button" variant="outline" className="w-fit self-end" onClick={next.onClick}>
        {next.label}
        <ArrowRight aria-hidden="true" />
      </Button>
    )}
  </section>
)

/** Type as four cards, Travel start and Valid until (spec M4-03 AC-4). */
export const DetailsFields = ({ builder }: StepProps) => (
  <>
    <ChoiceField
      legend="Type"
      variant="card"
      options={QUOTATION_TYPES}
      error={builder.errorOf('type')}
      inputProps={builder.form.register('type')}
    />
    <div className="grid gap-4 sm:grid-cols-2">
      <BuilderDate builder={builder} name="travelStartDate" label="Travel start" min={builder.today} />
      <BuilderDate
        builder={builder}
        name="validUntil"
        label="Valid until"
        description="Empty: 7 days after it is made."
        min={builder.today}
      />
    </div>
  </>
)

/** The discount in whole rupees and the notes and terms (spec M4-03 AC-4, AC-7). */
export const DiscountFields = ({ builder }: StepProps) => (
  <>
    <MoneyField builder={builder} name="discount" label="Discount" placeholder="0" />
    <TextareaField
      label="Notes and terms (optional)"
      rows={5}
      maxLength={2000}
      error={builder.errorOf('notes')}
      {...builder.form.register('notes')}
    />
  </>
)
