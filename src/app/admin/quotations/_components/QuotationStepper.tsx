'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { useServiceSummary } from '@/hooks/use-service-summary'
import { SERVICE_LABELS, type ServiceInput, type ServiceKind } from '@/lib/quotation-builder'
import { type StepperStep, stepperFields, stepperSteps } from '@/lib/quotation-steps'
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { DetailsFields, DiscountFields } from './BuilderSteps'
import LeadSummary from './LeadSummary'
import QuotationTotals from './QuotationTotals'
import ServiceFields from './ServiceFields'
import { AddService } from './ServicesStep'

type StepperProps = {
  builder: QuotationBuilderState
  lead: LeadDetail | null
  saveButton: ReactNode
  notice: ReactNode
}

const PART_TITLES = { who: ': who travels', price: ': the price', all: '' }

function titleOf(step: StepperStep, services: readonly ServiceInput[]) {
  if (step.kind === 'details') return 'Details'
  if (step.kind === 'discount') return 'Discount and notes'
  if (step.kind === 'review') return 'Review'
  return `${SERVICE_LABELS[services[step.index]?.kind ?? 'extra']}${PART_TITLES[step.part]}`
}

const ReviewRow = ({
  builder,
  index,
  onChange,
}: {
  builder: QuotationBuilderState
  index: number
  onChange: () => void
}) => {
  const summary = useServiceSummary(builder, index)
  return (
    <li className="flex items-center gap-3 rounded-xl border bg-card p-3">
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{summary.title}</span>
        <span className="block text-sm text-muted-foreground">{summary.amount}</span>
      </span>
      <Button type="button" variant="outline" size="sm" aria-label={`Change ${summary.title}`} onClick={onChange}>
        Change
      </Button>
    </li>
  )
}

/**
 * The builder below 1024 px (spec M4-03 AC-3, UI states, mockup m4-03 phones): one step at a time, a trip in two,
 * then "Discount and notes" and "Review"; Next checks the step's fields first. The bottom bar keeps Back, the total
 * and Next, or the save button on Review.
 */
const QuotationStepper = ({ builder, lead, saveButton, notice }: StepperProps) => {
  const services = builder.values.services
  const steps = stepperSteps(services)
  const index = Math.min(builder.stepperIndex, steps.length - 1)
  const step = steps[index]!
  const firstStepOf = (service: number, kinds: readonly Pick<ServiceInput, 'kind'>[] = services) =>
    stepperSteps(kinds).findIndex((one) => one.kind === 'service' && one.index === service)

  const next = async () => {
    if (await builder.form.trigger(stepperFields(step, services), { shouldFocus: true })) {
      builder.setStepperIndex(index + 1)
    }
  }
  const added = (service: number, kind: ServiceKind) =>
    builder.setStepperIndex(firstStepOf(service, [...services, { kind }]))

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-semibold text-muted-foreground">{`Step ${index + 1} of ${steps.length}`}</p>
      <section
        key={index}
        aria-labelledby="stepper-title"
        className="flex flex-col gap-5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
      >
        <h2 id="stepper-title" className="text-h3">
          {titleOf(step, services)}
        </h2>
        {step.kind === 'details' && lead && <LeadSummary lead={lead} />}
        {step.kind === 'details' && <DetailsFields builder={builder} />}
        {step.kind === 'service' && <ServiceFields builder={builder} index={step.index} part={step.part} />}
        {step.kind === 'service' && (
          <Button
            type="button"
            variant="ghost"
            className="w-fit text-destructive hover:text-destructive"
            onClick={() => builder.removeService(step.index)}
          >
            <Trash2 aria-hidden="true" />
            Remove service
          </Button>
        )}
        {step.kind === 'discount' && <DiscountFields builder={builder} />}
        {step.kind === 'review' && (
          <>
            <ul aria-label="Services on this quotation" className="flex flex-col gap-2">
              {builder.services.map((service, row) => (
                <ReviewRow
                  key={service.id}
                  builder={builder}
                  index={row}
                  onChange={() => builder.setStepperIndex(firstStepOf(row))}
                />
              ))}
            </ul>
            <AddService builder={builder} onAdd={added} />
            <QuotationTotals builder={builder} headingLevel="h3" />
          </>
        )}
      </section>
      {notice}
      <div
        role="group"
        aria-label="Step actions"
        className="sticky bottom-0 flex items-center gap-3 border-t bg-background py-3"
      >
        {index > 0 && (
          <Button type="button" variant="outline" onClick={() => builder.setStepperIndex(index - 1)}>
            <ArrowLeft aria-hidden="true" />
            Back
          </Button>
        )}
        <span className="flex-1 text-right font-semibold">
          {builder.totals.answer && <MoneyText amount={builder.totals.answer.total} />}
        </span>
        {step.kind === 'review' && saveButton}
        {step.kind !== 'review' && (
          <Button type="button" onClick={() => void next()}>
            Next
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  )
}

export default QuotationStepper
