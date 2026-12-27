'use client'

import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useEditPaymentForm } from '@/hooks/use-payment-form'
import { type Payment, paymentChangedLine } from '@/lib/payments'

import PaymentFields from './PaymentFields'

type EditProps = { runId: string; payment: Payment; onClose: () => void }

const EditForm = ({ runId, payment, onClose }: EditProps) => {
  const edit = useEditPaymentForm(runId, payment, (saved) => {
    toast.success('Payment updated', { description: paymentChangedLine(saved) })
    onClose()
  })

  return (
    <form noValidate onSubmit={edit.submit} className="grid gap-4">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit payment {payment.receiptNumber}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          The receipt number never changes.
        </DialogDescription>
      </div>
      {edit.failure && <FormAlert>{edit.failure}</FormAlert>}
      <PaymentFields form={edit.form} />
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={edit.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={edit.isPending} aria-busy={edit.isPending || undefined}>
          {edit.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}

type EditPaymentProps = { runId: string; payment: Payment | null; onClose: () => void }

/** "Edit payment RC-2026-0052" (spec M6-05 AC-7, mockup `m6-02`): the saved values, sent once, then a toast. */
const EditPayment = ({ runId, payment, onClose }: EditPaymentProps) => (
  <Dialog open={payment !== null} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-4 overflow-y-auto p-5 sm:max-w-lg sm:p-6 lg:max-h-viewport-xl">
      {payment && <EditForm runId={runId} payment={payment} onClose={onClose} />}
    </DialogContent>
  </Dialog>
)

export default EditPayment
