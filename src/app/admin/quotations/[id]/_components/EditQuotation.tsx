'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { useEditQuotation } from '@/hooks/use-quotation-save'
import { useQuotation, useQuotationLead } from '@/hooks/use-quotations'
import { leadPageLink, type Role } from '@/lib/auth'
import { QUOTATION_STATUS_ITEMS, type QuotationDetail } from '@/lib/quotation-builder'
import { ArrowLeft, FileLock } from 'lucide-react'
import Link from 'next/link'

import { BuilderSkeleton, LoadError, QuotationNotFound } from '../../_components/BuilderStates'
import QuotationBuilder from '../../_components/QuotationBuilder'

type Props = { id: string; role: Role }

const BackToLead = ({ quotation }: { quotation: QuotationDetail }) => (
  <Link
    href={leadPageLink(quotation.lead.id)}
    className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    {`Back to ${quotation.lead.leadNumber}`}
  </Link>
)

const Header = ({ quotation }: { quotation: QuotationDetail }) => {
  const status = QUOTATION_STATUS_ITEMS[quotation.status]
  return (
    <header className="flex flex-col gap-2">
      <BackToLead quotation={quotation} />
      <h1 className="flex flex-wrap items-center gap-3 font-heading text-h1 tabular-nums">
        {quotation.number} <StatusBadge tone={status.tone} label={status.label} status={quotation.status} />
      </h1>
    </header>
  )
}

const EditForm = ({ quotation, role }: { quotation: QuotationDetail; role: Role }) => {
  const answer = useQuotationLead(quotation.lead.id)
  const lead = answer.status === 'ready' ? answer.lead : null
  // Reload (409): the page again, with the quotation as it is now.
  const form = useEditQuotation(quotation, lead, role, () => window.location.reload())
  return (
    <QuotationBuilder
      builder={form}
      lead={lead}
      header={<Header quotation={quotation} />}
      save={{
        label: 'Save draft',
        busyLabel: 'Saving',
        isSaving: form.isSaving,
        canSave: form.canSave,
        cancelHref: leadPageLink(quotation.lead.id),
      }}
      onSubmit={form.submit}
    />
  )
}

/** A sent, accepted, rejected or expired quotation is not changed here; its read view comes in M4-11. */
const NotDraft = ({ quotation }: { quotation: QuotationDetail }) => (
  <div className="flex flex-col gap-6">
    <BackToLead quotation={quotation} />
    <EmptyState
      icon={<FileLock />}
      title={`${quotation.number} is ${QUOTATION_STATUS_ITEMS[quotation.status].label}`}
      description="Only a draft quotation can be changed."
      action={
        <Button asChild variant="outline">
          <Link href={leadPageLink(quotation.lead.id)}>Back to the lead</Link>
        </Button>
      }
    />
  </div>
)

/**
 * A draft quotation (spec M4-03 AC-10): the builder with the saved services and totals and "Save draft"; or the
 * loading, not-found, error and not-a-draft states.
 */
const EditQuotation = ({ id, role }: Props) => {
  const quotation = useQuotation(id)
  if (quotation.status === 'loading') return <BuilderSkeleton label="Loading the quotation" />
  if (quotation.status === 'not-found') return <QuotationNotFound />
  if (quotation.status === 'error')
    return <LoadError title="We could not load this quotation" onRetry={quotation.retry} />
  if (quotation.quotation.status !== 'draft') return <NotDraft quotation={quotation.quotation} />
  return <EditForm quotation={quotation.quotation} role={role} />
}

export default EditQuotation
