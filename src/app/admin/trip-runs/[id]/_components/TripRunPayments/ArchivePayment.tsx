'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchivePayment } from '@/hooks/use-payments'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { type Payment, paymentChangedLine, paymentSummary } from '@/lib/payments'

type ArchivePaymentProps = { runId: string; payment: Payment | null; onClose: () => void }

/** "Archive payment RC-2026-0052?" (spec M6-05 AC-8): once, then the toast; a failure stays in the dialog. */
const ArchivePayment = ({ runId, payment, onClose }: ArchivePaymentProps) => {
  const archive = useArchivePayment(runId)
  const close = () => {
    archive.reset()
    onClose()
  }
  const confirm = (picked: Payment) =>
    archive.mutate(picked.id, {
      onSuccess: () => {
        toast.success('Payment archived', { description: paymentChangedLine(picked) })
        close()
      },
    })
  return (
    <ConfirmDialog
      open={payment !== null}
      onOpenChange={(open) => !open && close()}
      title={`Archive payment ${payment?.receiptNumber ?? ''}?`}
      description={payment ? paymentSummary(payment) : ''}
      confirmLabel="Archive payment"
      pendingLabel="Archiving…"
      cancelLabel="Keep payment"
      destructive
      isPending={archive.isPending}
      error={vendorFailureOf(archive.error) ?? undefined}
      onConfirm={() => payment && confirm(payment)}
    >
      It leaves the payments list, the totals and the reports. Its receipt number is never used again.
    </ConfirmDialog>
  )
}

export default ArchivePayment
