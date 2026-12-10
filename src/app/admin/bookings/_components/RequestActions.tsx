'use client'

import TextareaField from '@/app/_components/shared/form/TextareaField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { type AdminBookingRequest, useUpdateBookingRequest } from '@/hooks/use-admin-booking-requests'
import { ApiError } from '@/lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

export const SAVE_FAILED = 'We could not reach the server. Please try again in a minute.'
const REASON_RULE = 'Write a reason of 5 to 300 characters.'
const reasonSchema = z.object({ reason: z.string().trim().min(5, REASON_RULE).max(300, REASON_RULE) })
type ReasonValues = z.infer<typeof reasonSchema>

type RequestActionsProps = { request: AdminBookingRequest; onConflict: () => void }

/**
 * Confirm and Cancel (spec M5-06 AC-5, AC-6, AC-8): pending has both, confirmed only Cancel, cancelled none. Cancel
 * asks for the reason the customer sees. One request per press; a 409 goes to the sheet.
 */
const RequestActions = ({ request, onConflict }: RequestActionsProps) => {
  const update = useUpdateBookingRequest(request.id)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState<string>()
  const form = useForm<z.input<typeof reasonSchema>, unknown, ReasonValues>({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: '' },
  })
  if (request.status === 'cancelled') return null

  const fail = (failure: unknown) => {
    if (failure instanceof ApiError && failure.status === 409) return onConflict()
    const reason = failure instanceof ApiError ? failure.fieldErrors.cancelReason : undefined
    if (reason) return form.setError('reason', { message: reason })
    setError(SAVE_FAILED)
  }
  const confirm = () => {
    if (update.isPending) return
    setError(undefined)
    update.mutate(
      { status: 'confirmed' },
      {
        onSuccess: () => toast.success('Request confirmed', { description: 'The customer sees it on My bookings.' }),
        onError: fail,
      },
    )
  }
  const cancel = form.handleSubmit(({ reason }) => {
    if (update.isPending) return
    setError(undefined)
    update.mutate(
      { status: 'cancelled', cancelReason: reason },
      {
        onSuccess: () => {
          setCancelling(false)
          toast.success('Request cancelled')
        },
        onError: fail,
      },
    )
  })
  const saving = update.isPending
  const cancelLabel = saving ? 'Saving…' : 'Cancel request'
  const confirmLabel = saving ? 'Saving…' : 'Confirm request'

  if (cancelling) {
    return (
      <form noValidate aria-label="Cancel the request" onSubmit={cancel} className="grid gap-3 rounded-xl border p-4">
        {error && <FormAlert>{error}</FormAlert>}
        <TextareaField
          label="Why are we cancelling? The customer sees this."
          maxLength={300}
          error={form.formState.errors.reason?.message}
          {...form.register('reason')}
        />
        <div className="flex gap-2">
          <Button type="submit" variant="destructive" disabled={saving}>
            {cancelLabel}
          </Button>
          <Button type="button" variant="ghost" disabled={saving} onClick={() => setCancelling(false)}>
            Keep it
          </Button>
        </div>
      </form>
    )
  }
  return (
    <div className="grid gap-3">
      {error && <FormAlert>{error}</FormAlert>}
      <div className="flex flex-wrap gap-2">
        {request.status === 'pending' && (
          <Button type="button" disabled={saving} onClick={confirm}>
            {confirmLabel}
          </Button>
        )}
        <Button type="button" variant="outline" disabled={saving} onClick={() => setCancelling(true)}>
          Cancel request
        </Button>
      </div>
    </div>
  )
}

export default RequestActions
