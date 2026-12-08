'use client'

import StatusBadge from '@/app/_components/shared/StatusBadge'
import { useEditQuotation } from '@/hooks/use-quotation-save'
import { useQuotation, useQuotationLead } from '@/hooks/use-quotations'
import { canSee, leadPageLink, type Role } from '@/lib/auth'
import { QUOTATION_STATUS_ITEMS, type QuotationDetail } from '@/lib/quotation-builder'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { BuilderSkeleton, LoadError, QuotationNotFound } from '../../_components/BuilderStates'
import QuotationBuilder from '../../_components/QuotationBuilder'
import QuotationActions from './QuotationActions'
import QuotationView from './QuotationView'
import ShareMenu from './ShareMenu'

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

const Header = ({ quotation, actions }: { quotation: QuotationDetail; actions: ReactNode }) => {
  const status = QUOTATION_STATUS_ITEMS[quotation.status]
  return (
    <header className="flex flex-col gap-2">
      <BackToLead quotation={quotation} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex flex-wrap items-center gap-3 font-heading text-h1 tabular-nums">
          {quotation.number} <StatusBadge tone={status.tone} label={status.label} status={quotation.status} />
        </h1>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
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
      header={
        <Header
          quotation={quotation}
          actions={
            <>
              <ShareMenu quotation={quotation} role={role} />
              <QuotationActions quotation={quotation} role={role} hasUnsavedChanges={form.canSave} />
            </>
          }
        />
      }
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

/**
 * A quotation's page: a draft opens in the builder with "Save draft" (spec M4-03 AC-10) and the status buttons beside
 * its title (spec M4-11 AC-6, AC-8); any other status, and every quotation for operations and accounts, opens in the
 * read view (spec M4-11 AC-4, AC-10). Or the loading, not-found and error states.
 */
const EditQuotation = ({ id, role }: Props) => {
  const quotation = useQuotation(id)
  if (quotation.status === 'loading') return <BuilderSkeleton label="Loading the quotation" />
  if (quotation.status === 'not-found') return <QuotationNotFound />
  if (quotation.status === 'error')
    return <LoadError title="We could not load this quotation" onRetry={quotation.retry} />
  const saved = quotation.quotation
  if (saved.status !== 'draft' || !canSee(role, 'quotation-building')) {
    const actions = (
      <>
        <ShareMenu quotation={saved} role={role} />
        <QuotationActions quotation={saved} role={role} />
      </>
    )
    return <QuotationView quotation={saved} role={role} actions={actions} />
  }
  return <EditForm quotation={saved} role={role} />
}

export default EditQuotation
