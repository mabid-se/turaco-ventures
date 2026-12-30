'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { useMediaQuery } from '@/hooks/use-media-query'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import Link from 'next/link'
import type { FormEventHandler, ReactNode } from 'react'

import { DetailsFields, DiscountFields, StepSection, StepsNav } from './BuilderSteps'
import LeadSummary from './LeadSummary'
import { PeopleFields, PlanLines, StartFromTrip } from './PlanFields'
import PlanDays from './PlanDays'
import QuotationStepper from './QuotationStepper'
import QuotationTotals from './QuotationTotals'
import ServicesList from './ServicesStep'

/** The save button's words and state, and where Cancel goes (the lead page; Assumptions: no unsaved-changes warning). */
export type SaveAction = { label: string; busyLabel: string; isSaving: boolean; canSave: boolean; cancelHref: string }

type BuilderProps = {
  builder: QuotationBuilderState
  lead: LeadDetail | null
  /** The page's h1 and its link back. */
  header: ReactNode
  save: SaveAction
  onSubmit: FormEventHandler<HTMLFormElement>
}

type PartsProps = { builder: QuotationBuilderState; lead: LeadDetail | null; saveButton: ReactNode; notice: ReactNode }

const PlanPart = ({ title, hint, children }: { title: string; hint: string; children: ReactNode }) => (
  <div className="flex flex-col gap-4 border-t pt-5">
    <div>
      <h3 className="font-sans text-base font-semibold">{title}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>
    </div>
    {children}
  </div>
)

/** From 1024 px (spec M4-03 AC-3): the steps on the left, the lead and the totals beside them. */
const StepsLayout = ({ builder, lead, saveButton, notice }: PartsProps) => (
  <div className="grid items-start gap-6 lg:grid-cols-3">
    <div className="flex flex-col gap-4 lg:col-span-2">
      <StepsNav builder={builder} />
      {builder.step === 'details' && (
        <StepSection
          id="step-details"
          title="Details"
          next={{ label: 'Next: services', onClick: () => builder.setStep('services') }}
        >
          <DetailsFields builder={builder} />
        </StepSection>
      )}
      {builder.step === 'services' && (
        <StepSection
          id="step-services"
          title="Services"
          next={{ label: 'Next: plan', onClick: () => builder.setStep('plan') }}
        >
          <ServicesList builder={builder} />
        </StepSection>
      )}
      {builder.step === 'plan' && (
        <StepSection
          id="step-plan"
          title="Plan"
          hint="Optional. Shown to the customer on the quotation page and the PDF."
          next={{ label: 'Next: discount and notes', onClick: () => builder.setStep('discount') }}
        >
          <StartFromTrip builder={builder} />
          <PeopleFields builder={builder} />
          <PlanPart title="Day by day" hint="One day opens at a time.">
            <PlanDays builder={builder} />
          </PlanPart>
          <PlanPart
            title="Included and not included"
            hint="One line for each item, in the order the customer reads them."
          >
            <PlanLines builder={builder} />
          </PlanPart>
        </StepSection>
      )}
      {builder.step === 'discount' && (
        <StepSection id="step-discount" title="Discount and notes">
          <DiscountFields builder={builder} />
        </StepSection>
      )}
    </div>
    <div className="flex flex-col gap-4 lg:sticky lg:top-header-offset">
      {lead && <LeadSummary lead={lead} />}
      <QuotationTotals builder={builder}>
        {notice}
        {saveButton}
      </QuotationTotals>
    </div>
  </div>
)

/**
 * The quotation builder (spec M4-03 AC-3 to AC-10): four steps from 1024 px, a stepper below it. One form, so Enter
 * and the save button both run the page's save.
 */
const QuotationBuilder = ({ builder, lead, header, save, onSubmit }: BuilderProps) => {
  const isPhone = useMediaQuery('(width < 64rem)')
  const saveButton = (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button asChild variant="ghost" size="lg">
        <Link href={save.cancelHref}>Cancel</Link>
      </Button>
      <Button type="submit" size="lg" disabled={save.isSaving || !save.canSave}>
        {(save.isSaving && save.busyLabel) || save.label}
      </Button>
    </div>
  )
  const notice = builder.showsMarkedFields && <FormAlert>Please check the marked fields.</FormAlert>
  const Layout = isPhone ? QuotationStepper : StepsLayout
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      {header}
      <Layout builder={builder} lead={lead} saveButton={saveButton} notice={notice} />
    </form>
  )
}

export default QuotationBuilder
