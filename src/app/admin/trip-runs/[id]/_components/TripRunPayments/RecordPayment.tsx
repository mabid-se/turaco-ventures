'use client'

import { CircleCheck, Download } from 'lucide-react'
import { useState } from 'react'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useRecordPaymentForm } from '@/hooks/use-payment-form'
import { balanceLine, type Payment, type PaymentTotals, recordedLine, recordIntro } from '@/lib/payments'
import type { TripRun } from '@/lib/trip-runs'

import PaymentFields from './PaymentFields'

type RecordPaymentProps = {
  run: TripRun
  open: boolean
  onClose: () => void
  /** The run's totals from the list; refreshed after the save. */
  totals: PaymentTotals
  /** True while the list is asked again, so the balance line waits for the new totals. */
  isRefreshing: boolean
  onDownload: (payment: Payment) => void
  onWhatsapp: (payment: Payment) => void
}

type BodyProps = Omit<RecordPaymentProps, 'open'>

/** AC-6: the new receipt number, the payment's line, the balance now (Q1 A), and the receipt actions. */
const Recorded = ({
  payment,
  totals,
  isRefreshing,
  onDownload,
  onWhatsapp,
  onClose,
}: BodyProps & { payment: Payment }) => {
  const balance = isRefreshing ? null : balanceLine(totals)
  return (
    <div className="grid gap-5">
      <div className="grid justify-items-center gap-1 py-4 text-center">
        <CircleCheck aria-hidden="true" className="size-10 text-success" />
        <p className="mt-3 font-semibold">Payment recorded</p>
        <p className="font-heading text-h3 tabular-nums">{payment.receiptNumber}</p>
        <p className="text-muted-foreground">{[recordedLine(payment), balance].filter(Boolean).join(' ')}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={() => onDownload(payment)}>
            <Download aria-hidden="true" />
            Download receipt
          </Button>
          <Button type="button" variant="whatsapp" onClick={() => onWhatsapp(payment)}>
            <WhatsAppIcon aria-hidden="true" />
            WhatsApp text
          </Button>
        </div>
      </div>
      <div className="flex justify-end border-t pt-4">
        <Button type="button" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  )
}

/** AC-5: the form, sent once; a failure keeps what was typed. */
const RecordBody = (props: BodyProps) => {
  const { run, totals, onClose } = props
  const [saved, setSaved] = useState<Payment | null>(null)
  const record = useRecordPaymentForm(run.id, setSaved)

  return (
    <>
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Record payment</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          {run.title} · {run.customerName}
        </DialogDescription>
      </div>
      {saved && <Recorded {...props} payment={saved} />}
      {!saved && (
        <form noValidate onSubmit={record.submit} className="grid gap-4">
          {record.failure && <FormAlert>{record.failure}</FormAlert>}
          <p className="text-sm text-muted-foreground">{recordIntro(totals)}</p>
          <PaymentFields form={record.form} />
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="ghost" disabled={record.isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={record.isPending} aria-busy={record.isPending || undefined}>
              {record.isPending ? 'Saving…' : 'Record payment'}
            </Button>
          </div>
        </form>
      )}
    </>
  )
}

/** "Record payment" (spec M6-05 AC-5, AC-6, mockup `m6-02`): each opening starts an empty form. */
const RecordPayment = ({ open, ...props }: RecordPaymentProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && props.onClose()}>
    <DialogContent className="max-h-viewport-lg gap-4 overflow-y-auto p-5 sm:max-w-lg sm:p-6 lg:max-h-viewport-xl">
      {open && <RecordBody {...props} />}
    </DialogContent>
  </Dialog>
)

export default RecordPayment
