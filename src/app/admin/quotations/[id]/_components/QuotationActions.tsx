'use client'

import { CircleCheck, Copy, Send, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Button } from '@/app/_components/ui/button'
import { useChangeQuotationStatus, useDuplicateQuotation } from '@/hooks/use-quotations'
import { ApiError } from '@/lib/api'
import { canSee, quotationPageLink, type Role } from '@/lib/auth'
import type { QuotationDetail } from '@/lib/quotation-builder'

type Change = 'sent' | 'accepted' | 'rejected'

/** Each change's button and the word in its title and toast ("Mark QT-2026-0014 as sent?"). */
const CHANGES = {
  sent: { label: 'Mark as sent', icon: Send },
  accepted: { label: 'Mark accepted', icon: CircleCheck },
  rejected: { label: 'Mark rejected', icon: X },
} as const

/** What each status may become (API M4-04): a draft is sent, a sent quotation accepted or rejected. */
const NEXT: Record<QuotationDetail['status'], Change[]> = {
  draft: ['sent'],
  sent: ['accepted', 'rejected'],
  accepted: [],
  rejected: [],
  expired: [],
}

/** A refused change shows the API's own words (AC-9); anything else the general failure (Error behavior). */
const showFailure = (error: Error) => {
  if (error instanceof ApiError && error.status === 409) {
    toast.error(error.message)
    return
  }
  if (error instanceof ApiError && error.isUnauthorized) return
  toast.error('We could not change the quotation', { description: 'Please try again in a minute.' })
}

type ActionsProps = { quotation: QuotationDetail; role: Role; hasUnsavedChanges?: boolean }

/**
 * The status buttons and Duplicate (spec M4-11 AC-6 to AC-9, Q1 A): each status change is confirmed first, because it
 * cannot be undone. Operations and accounts get none (AC-10); the API checks every request.
 */
const QuotationActions = ({ quotation, role, hasUnsavedChanges = false }: ActionsProps) => {
  const router = useRouter()
  const [asking, setAsking] = useState<Change | null>(null)
  const change = useChangeQuotationStatus(quotation.id)
  const duplicate = useDuplicateQuotation(quotation.id)
  const hintId = useId()
  if (!canSee(role, 'quotation-building')) return null

  const confirm = (status: Change) =>
    change.mutate(status, {
      onSuccess: (saved) => toast.success(`${saved.number} marked as ${status}`),
      onError: showFailure,
      onSettled: () => setAsking(null),
    })
  const copy = () =>
    duplicate.mutate(undefined, {
      onSuccess: (copied) => {
        toast.success(`Copied to a new draft, ${copied.number}`, {
          description: 'Same lead, lines and prices. It opens now.',
        })
        router.push(quotationPageLink(copied.id))
      },
      onError: showFailure,
    })
  const blocked = quotation.status === 'draft' && hasUnsavedChanges

  return (
    <>
      {NEXT[quotation.status].map((status) => {
        const { label, icon: Icon } = CHANGES[status]
        return (
          <Button
            key={status}
            type="button"
            variant="outline"
            disabled={blocked || change.isPending}
            aria-describedby={(blocked && hintId) || undefined}
            onClick={() => setAsking(status)}
            className="active:scale-95"
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        )
      })}
      {blocked && (
        <span id={hintId} className="text-sm text-muted-foreground">
          Save the draft first.
        </span>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={duplicate.isPending}
        aria-busy={duplicate.isPending || undefined}
        onClick={copy}
        className="active:scale-95"
      >
        <Copy aria-hidden="true" />
        {(duplicate.isPending && 'Duplicating') || 'Duplicate'}
      </Button>
      {asking && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setAsking(null)}
          title={`Mark ${quotation.number} as ${asking}?`}
          description="This cannot be undone."
          confirmLabel={CHANGES[asking].label}
          pendingLabel="Marking..."
          isPending={change.isPending}
          onConfirm={() => confirm(asking)}
        />
      )}
    </>
  )
}

export default QuotationActions
