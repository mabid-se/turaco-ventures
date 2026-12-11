'use client'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import WhatsappText from '@/app/admin/_components/WhatsappText'
import { usePaymentWhatsappText } from '@/hooks/use-payments'
import { whatsappLinkOf } from '@/lib/leads'
import type { Payment } from '@/lib/payments'
import { SHEET_DIALOG } from '@/lib/utils'

const HINT =
  'Change it here before you copy it; the change is not saved. The reference and balance lines show only when there is one.'
const NOT_FOUND = { title: 'Payment not found', line: 'It may have been archived, or the link is wrong.' }

/** The run has no customer phone, so WhatsApp opens with the text and staff pick the chat (mockup `m6-02`). */
const linkOf = (text: string) => whatsappLinkOf('', text)

type PaymentWhatsappProps = { payment: Payment | null; customerName: string; onClose: () => void }

/**
 * "WhatsApp text" for a receipt (spec M6-05 AC-10, API M6-04): the API's message in English or Urdu, as the
 * quotation's dialog (spec M4-05). Closing drops the texts and the edits.
 */
const PaymentWhatsapp = ({ payment, customerName, onClose }: PaymentWhatsappProps) => (
  <Dialog open={payment !== null} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className={SHEET_DIALOG}>
      {payment && (
        <>
          <div>
            <DialogTitle className="text-h3">WhatsApp text</DialogTitle>
            <DialogDescription className="mt-1 text-muted-foreground">
              {`Receipt ${payment.receiptNumber} for ${customerName}. Opens WhatsApp, where you pick the chat.`}
            </DialogDescription>
          </div>
          <WhatsappText
            id={payment.id}
            useText={usePaymentWhatsappText}
            linkOf={linkOf}
            hint={HINT}
            notFound={NOT_FOUND}
          />
        </>
      )}
    </DialogContent>
  </Dialog>
)

export default PaymentWhatsapp
