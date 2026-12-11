'use client'

import { Archive, Download, EllipsisVertical, Pencil } from 'lucide-react'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import type { Payment } from '@/lib/payments'

export type PaymentActions = {
  onDownload: (payment: Payment) => void
  onWhatsapp: (payment: Payment) => void
  /** Edit and Archive, only for those who keep the books (AC-4). */
  onEdit?: (payment: Payment) => void
  onArchive?: (payment: Payment) => void
}

const ITEM = 'min-h-11'

/** The row menu (AC-4, mockup `m6-02`): the receipt and its text for everyone, then Edit and Archive. */
const PaymentMenu = ({ payment, onDownload, onWhatsapp, onEdit, onArchive }: { payment: Payment } & PaymentActions) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${payment.receiptNumber}`}>
        <EllipsisVertical aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-52">
      <DropdownMenuItem onSelect={() => onDownload(payment)} className={ITEM}>
        <Download aria-hidden="true" />
        Download receipt
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={() => onWhatsapp(payment)} className={ITEM}>
        <WhatsAppIcon aria-hidden="true" />
        WhatsApp text
      </DropdownMenuItem>
      {onEdit && (
        <DropdownMenuItem onSelect={() => onEdit(payment)} className={ITEM}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
      )}
      {onArchive && (
        <DropdownMenuItem variant="destructive" onSelect={() => onArchive(payment)} className={ITEM}>
          <Archive aria-hidden="true" />
          Archive
        </DropdownMenuItem>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

export default PaymentMenu
