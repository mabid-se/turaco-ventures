'use client'

import { DetailSkeleton, LeadLoadError, LeadNotFound } from '@/app/admin/leads/[id]/_components/LeadDetail'
import LeadForm from '@/app/admin/leads/_components/LeadForm'
import { type LeadDetail, useLeadDetail } from '@/hooks/use-lead-detail'
import { useEditLeadForm } from '@/hooks/use-lead-form'
import { leadPageLink, type Role } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { LEAD_SOURCE_LABELS } from '@/lib/leads'
import type { QuoteOptions } from '@/lib/quote-page'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type Me = { id: string; name: string; role: Role }
type EditLeadProps = { id: string; options: QuoteOptions; me: Me }

/** The form, once the lead is here; a lead gone on save shows the not-found page (Error behavior). */
const EditForm = ({ lead, options, me }: { lead: LeadDetail; options: QuoteOptions; me: Me }) => {
  const edit = useEditLeadForm(lead, options)
  if (edit.isGone) return <LeadNotFound />
  const source = LEAD_SOURCE_LABELS[lead.source].toLowerCase()
  return (
    <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <Link
        href={leadPageLink(lead.id)}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span className="tabular-nums">{lead.leadNumber}</span>
      </Link>
      <h1 className="mt-2 text-h1">Edit details</h1>
      <p className="mt-2 text-muted-foreground">
        {`${lead.name} · ${source} lead, received ${formatDate(lead.createdAt)}`}
      </p>
      <LeadForm
        fields={edit}
        submit={edit.submit}
        isPending={edit.isPending}
        mode="edit"
        me={{ id: me.id, name: me.name, canAssign: false }}
        isWebsite={lead.source === 'website'}
        cancelHref={leadPageLink(lead.id)}
      />
    </div>
  )
}

/** Edit details (spec M4-02 AC-7, AC-8, mockup `m4-02?view=edit`): loading, error and not-found as the lead page. */
const EditLead = ({ id, options, me }: EditLeadProps) => {
  const detail = useLeadDetail(id)
  if (detail.status === 'loading') return <DetailSkeleton />
  if (detail.status === 'not-found') return <LeadNotFound />
  if (detail.status === 'error') return <LeadLoadError onRetry={detail.retry} />
  return <EditForm lead={detail.lead} options={options} me={me} />
}

export default EditLead
