'use client'

import { Button } from '@/app/_components/ui/button'
import { type MyPayment, useReceiptPdf } from '@/hooks/use-my-payments'
import { Download, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

const showFailure = () =>
  toast.error('We could not download the receipt', { description: 'Please try again in a minute.' })

type ReceiptButtonProps = {
  payment: Pick<MyPayment, 'id' | 'receiptNumber'>
  /** The table's icon button; the phone card shows the words. */
  compact?: boolean
}

/**
 * A payment's receipt PDF (spec M5-04 AC-4, AC-9): named "Download receipt RC-2026-0047"; only its own row shows
 * "Downloading…" and is off while the one request runs. A failure shows a toast.
 */
const ReceiptButton = ({ payment, compact = false }: ReceiptButtonProps) => {
  const receipt = useReceiptPdf(payment)
  const name = receipt.isPending ? 'Downloading…' : `Download receipt ${payment.receiptNumber}`
  const Icon = receipt.isPending ? LoaderCircle : Download
  const download = () => receipt.mutate(undefined, { onError: showFailure })

  if (compact) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={name}
        disabled={receipt.isPending}
        onClick={download}
      >
        <Icon className="data-[busy=true]:animate-spin" data-busy={receipt.isPending} aria-hidden="true" />
      </Button>
    )
  }
  return (
    <Button
      type="button"
      variant="outline"
      className="mt-4 w-full"
      aria-label={name}
      disabled={receipt.isPending}
      onClick={download}
    >
      <Icon className="data-[busy=true]:animate-spin" data-busy={receipt.isPending} aria-hidden="true" />
      {receipt.isPending ? 'Downloading…' : 'Download receipt'}
    </Button>
  )
}

export default ReceiptButton
