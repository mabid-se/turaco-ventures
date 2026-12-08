'use client'

import PageHeader from '@/app/_components/shared/PageHeader'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import { useNewQuotation } from '@/hooks/use-quotation-save'
import { useQuotationLead } from '@/hooks/use-quotations'
import { leadPageLink, type Role } from '@/lib/auth'

import { BuilderSkeleton, LeadNotFound, LoadError } from '../../_components/BuilderStates'
import QuotationBuilder from '../../_components/QuotationBuilder'

type Props = { leadId: string; role: Role }

const NewQuotationForm = ({ lead, role }: { lead: LeadDetail; role: Role }) => {
  const form = useNewQuotation(lead, role)
  return (
    <QuotationBuilder
      builder={form}
      lead={lead}
      header={<PageHeader eyebrow="Quotations" title="New quotation" />}
      save={{
        label: 'Create quotation',
        busyLabel: 'Creating',
        isSaving: form.isSaving,
        canSave: form.canSave,
        cancelHref: leadPageLink(lead.id),
      }}
      onSubmit={form.submit}
    />
  )
}

/**
 * A new quotation for a lead (spec M4-03 AC-2 to AC-9): filled in from the lead's request; or the loading, "Lead not
 * found" and error states.
 */
const NewQuotation = ({ leadId, role }: Props) => {
  const lead = useQuotationLead(leadId)
  if (lead.status === 'loading') return <BuilderSkeleton label="Loading the lead" />
  if (lead.status === 'not-found') return <LeadNotFound />
  if (lead.status === 'error') return <LoadError title="We could not load this lead" onRetry={lead.retry} />
  return <NewQuotationForm lead={lead.lead} role={role} />
}

export default NewQuotation
