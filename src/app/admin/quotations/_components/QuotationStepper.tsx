'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { useServiceSummary } from '@/hooks/use-service-summary'
import { SERVICE_LABELS, type ServiceInput, type ServiceKind } from '@/lib/quotation-builder'
import { type PlanPart, type StepperStep, stepperFields, stepperProgress, stepperSteps } from '@/lib/quotation-steps'
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { DetailsFields, DiscountFields } from './BuilderSteps'
import LeadSummary from './LeadSummary'
import PlanDays from './PlanDays'
import { PeopleFields, PlanLines, StartFromTrip } from './PlanFields'
import QuotationTotals from './QuotationTotals'
import ServiceFields from './ServiceFields'
import StepperCircles from './StepperCircles'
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
  if (step.kind === 'plan') return PLAN_TITLES[step.part]
  return `${SERVICE_LABELS[services[step.index]?.kind ?? 'extra']}${PART_TITLES[step.part]}`
}

const PLAN_TITLES: Record<PlanPart, string> = {
  people: 'Title and people',
  days: 'Days',
  included: 'Included and not included',
}
const PLAN_HINTS: Record<PlanPart, string> = {
  people: 'Optional. What the customer reads on the quotation page and the PDF.',
  days: 'Optional. One day opens at a time.',
  included: 'Optional. One line for each item, in the order the customer reads them.',
}

/** The plan's three short steps (spec M9-10 Q2 A). */
const PlanPartFields = ({ builder, part }: { builder: QuotationBuilderState; part: PlanPart }) => (
  <>
    <p className="-mt-3 text-sm text-muted-foreground">{PLAN_HINTS[part]}</p>
    {part === 'people' && <StartFromTrip builder={builder} />}
    {part === 'people' && <PeopleFields builder={builder} />}
    {part === 'days' && <PlanDays builder={builder} />}
    {part === 'included' && <PlanLines builder={builder} />}
  </>
)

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
 * the plan in three, then "Discount and notes" and "Review". The circles are the stages (spec M9-10). Going forward
 * checks the fields in between first. The bottom bar keeps Back, the total
 * and Next, or the save button on Review.
 */
const QuotationStepper = ({ builder, lead, saveButton, notice }: StepperProps) => {
  const services = builder.values.services
  const steps = stepperSteps(services)
  const index = Math.min(builder.stepperIndex, steps.length - 1)
  const step = steps[index]!
  const firstStepOf = (service: number, kinds: readonly Pick<ServiceInput, 'kind'>[] = services) =>
    stepperSteps(kinds).findIndex((one) => one.kind === 'service' && one.index === service)

  const progress = stepperProgress(steps, index)

  const goTo = async (target: number) => {
    const fields = steps.slice(index, target).flatMap((one) => stepperFields(one, services))
    if (target <= index || (await builder.form.trigger(fields))) builder.setStepperIndex(target)
    else builder.showErrorIn(fields)
  }
  const added = (service: number, kind: ServiceKind) =>
    builder.setStepperIndex(firstStepOf(service, [...services, { kind }]))

  return (
    <div className="flex flex-col gap-5">
      <StepperCircles progress={progress} onGo={(target) => void goTo(target)} />
      <section
        key={index}
        aria-labelledby="stepper-title"
        className="flex flex-col gap-5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
      >
        <div>
          {progress.label !== titleOf(step, services) && (
            <p className="text-sm font-semibold text-muted-foreground">{progress.label}</p>
          )}
          <h2 id="stepper-title" className="text-h3">
            {titleOf(step, services)}
          </h2>
        </div>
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
        {step.kind === 'plan' && <PlanPartFields builder={builder} part={step.part} />}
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
          <Button type="button" onClick={() => void goTo(index + 1)}>
            Next
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  )
}

export default QuotationStepper
