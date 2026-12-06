'use client'

import LeadForm from '@/app/admin/leads/_components/LeadForm'
import { useNewLeadForm } from '@/hooks/use-lead-form'
import { canAssignLeads, LEADS_PAGE_LINK, type Role } from '@/lib/auth'
import type { QuoteOptions } from '@/lib/quote-page'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type NewLeadProps = { options: QuoteOptions; me: { id: string; name: string; role: Role } }

/** Add lead (spec M4-02 AC-2 to AC-6, mockup `m4-02`): a lead from a call, WhatsApp, a walk-in or social media. */
const NewLead = ({ options, me }: NewLeadProps) => {
  const person = { id: me.id, name: me.name, canAssign: canAssignLeads(me.role) }
  const lead = useNewLeadForm(options, person)
  return (
    <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <Link
        href={LEADS_PAGE_LINK}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Leads
      </Link>
      <h1 className="mt-2 text-h1">Add lead</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        For a call, WhatsApp message, walk-in, Facebook or Instagram enquiry. Only the name, phone, source and request
        type are needed; add the rest now or later from the lead&apos;s page.
      </p>
      <LeadForm
        fields={lead}
        submit={lead.submit}
        isPending={lead.isPending}
        mode="new"
        me={person}
        cancelHref={LEADS_PAGE_LINK}
      />
    </div>
  )
}

export default NewLead
