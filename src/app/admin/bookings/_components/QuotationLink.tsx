'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import SearchBox from '@/app/_components/shared/SearchBox'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import {
  type AdminBookingRequest,
  useCustomerQuotations,
  useUpdateBookingRequest,
} from '@/hooks/use-admin-booking-requests'
import { ApiError } from '@/lib/api'
import { quotationPageLink } from '@/lib/auth'
import { QUOTATION_STATUS_ITEMS, TYPE_LABELS } from '@/lib/quotation-builder'
import Link from 'next/link'
import { useState } from 'react'

import { SAVE_FAILED } from './RequestActions'

/** Why a link was refused (spec M5-06 AC-8, error behavior). */
const LINK_ERRORS: Record<number, string> = {
  422: 'This quotation belongs to another customer',
  404: 'Quotation not found',
}

type QuotationLinkProps = { request: AdminBookingRequest; onConflict: () => void }

type PickerProps = { request: AdminBookingRequest; disabled: boolean; onPick: (id: string) => void }

/** "Search by number or name" over the customer's quotations only (Q1 B); a pick links at once. */
const Picker = ({ request, disabled, onPick }: PickerProps) => {
  const [q, setQ] = useState('')
  const quotations = useCustomerQuotations(request.customer.id, q, true)
  const rows = quotations.data

  const results = () => {
    if (!rows) return <Skeleton role="status" aria-label="Loading quotations" className="h-10 rounded-lg" />
    if (rows.length === 0 && !q) {
      return (
        <p className="text-sm text-muted-foreground">
          No quotations for {request.customer.name} yet. A quotation starts from a lead.
        </p>
      )
    }
    if (rows.length === 0) return <p className="text-sm text-muted-foreground">No quotations match</p>
    return (
      <ul className="grid gap-1.5">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(row.id)}
              className="w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:bg-accent disabled:opacity-60"
            >
              <span className="font-semibold tabular-nums">{row.number}</span>
              {` · ${row.lead.name} · ${TYPE_LABELS[row.type]} · ${QUOTATION_STATUS_ITEMS[row.status].label}`}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="grid gap-2">
      <SearchBox label="Search by number or name" placeholder="QT-2026-0031 or a name" value={q} onSearch={setQ} />
      <p className="text-xs text-muted-foreground">
        Picking one links it at once. Only this customer&apos;s quotations fit.
      </p>
      {results()}
    </div>
  )
}

/**
 * "Link a quotation" (spec M5-06 AC-7, AC-8): the linked number with "Unlink", or the picker. One request per press;
 * a 409 goes to the sheet, a 422 or 404 shows under the picker.
 */
const QuotationLink = ({ request, onConflict }: QuotationLinkProps) => {
  const update = useUpdateBookingRequest(request.id)
  const [error, setError] = useState<string>()

  const link = (quotationId: string | null) => {
    if (update.isPending) return
    setError(undefined)
    update.mutate(
      { quotationId },
      {
        onError: (failure) => {
          const status = failure instanceof ApiError ? failure.status : 0
          if (status === 409) return onConflict()
          setError(LINK_ERRORS[status] ?? SAVE_FAILED)
        },
      },
    )
  }

  return (
    <section aria-labelledby="link-quotation-title" className="grid gap-3 rounded-xl border p-4">
      <h3 id="link-quotation-title" className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
        Link a quotation
      </h3>
      {request.quotation && (
        <div className="flex items-center justify-between gap-3">
          <Link href={quotationPageLink(request.quotation.id)} className="font-semibold tabular-nums hover:underline">
            {request.quotation.number}
          </Link>
          <Button type="button" variant="outline" size="sm" disabled={update.isPending} onClick={() => link(null)}>
            Unlink
          </Button>
        </div>
      )}
      {!request.quotation && <Picker request={request} disabled={update.isPending} onPick={link} />}
      {error && <FormAlert>{error}</FormAlert>}
    </section>
  )
}

export default QuotationLink
