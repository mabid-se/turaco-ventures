'use client'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import WhatsappText from '@/app/admin/_components/WhatsappText'
import { useWhatsappText } from '@/hooks/use-quotation-share'
import { displayPhone, whatsappLinkOf } from '@/lib/leads'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { SHEET_DIALOG } from '@/lib/utils'

import { NOT_FOUND } from './ShareLinkDialog'

const HINT =
  'Change it here before you copy it; the change is not saved. The link line shows only when the quotation has a link.'

type Props = { quotation: QuotationDetail; open: boolean; onOpenChange: (open: boolean) => void }

/**
 * "WhatsApp text" (spec M4-05, mockup `m4-03` round 4): the API's message in English or Urdu, to change, copy or send to
 * the lead's phone. Closing drops the texts and the edits, so the next opening starts from the API's text (AC-4, AC-8).
 */
const WhatsappTextDialog = ({ quotation, open, onOpenChange }: Props) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className={SHEET_DIALOG}>
      <div>
        <DialogTitle className="text-h3">WhatsApp text</DialogTitle>
        <DialogDescription className="mt-1 text-muted-foreground">
          {`For ${quotation.lead.name}, ${displayPhone(quotation.lead.phone)}. Opens WhatsApp with this text.`}
        </DialogDescription>
      </div>
      <WhatsappText
        id={quotation.id}
        useText={useWhatsappText}
        linkOf={(text) => whatsappLinkOf(quotation.lead.phone, text)}
        hint={HINT}
        notFound={NOT_FOUND}
      />
    </DialogContent>
  </Dialog>
)

export default WhatsappTextDialog
