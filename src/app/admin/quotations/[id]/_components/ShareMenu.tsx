'use client'

import { ChevronDown, Download, Link2, Share2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { useQuotationPdf } from '@/hooks/use-quotation-share'
import { ApiError } from '@/lib/api'
import { canSee, type Role } from '@/lib/auth'
import type { QuotationDetail } from '@/lib/quotation-builder'

import ShareLinkDialog, { NOT_FOUND } from './ShareLinkDialog'
import WhatsappTextDialog from './WhatsappTextDialog'

/** A 404 says the quotation is gone; a 401 goes to sign in; anything else is the AC-3 failure. */
const showPdfFailure = (error: Error) => {
  if (error instanceof ApiError && error.isUnauthorized) return
  if (error instanceof ApiError && error.status === 404) {
    toast.error(NOT_FOUND.title, { description: NOT_FOUND.line })
    return
  }
  toast.error('We could not make the PDF', {
    description: 'We could not reach the server. Please try again in a minute.',
  })
}

type ItemProps = { icon: ReactNode; label: string; line: string; onSelect: () => void; disabled?: boolean }

/** A menu item with its icon and a small second line (mockup `m4-03` round 4). */
const ShareItem = ({ icon, label, line, onSelect, disabled }: ItemProps) => (
  <DropdownMenuItem className="min-h-11 items-start gap-3 rounded-lg" disabled={disabled} onSelect={onSelect}>
    {icon}
    <span className="min-w-0 flex-1">
      {label}
      <span className="block text-xs font-normal text-muted-foreground">{line}</span>
    </span>
  </DropdownMenuItem>
)

type ShareMenuProps = { quotation: QuotationDetail; role: Role }

/**
 * "Share" beside the status buttons on every saved quotation (spec M4-04 AC-1 to AC-3, AC-8): Download PDF and the
 * WhatsApp text (spec M4-05 AC-1) for every role that opens it, Share link for the super admin, admins and sales. A
 * draft reminds staff to mark it as sent (M4-05 Q1 B). The API checks every request.
 */
const ShareMenu = ({ quotation, role }: ShareMenuProps) => {
  const pdf = useQuotationPdf(quotation)
  const [open, setOpen] = useState<'link' | 'whatsapp' | null>(null)
  const openChange = (dialog: 'link' | 'whatsapp') => (isOpen: boolean) => setOpen((isOpen && dialog) || null)
  const fileName = `${quotation.number}.pdf`

  const download = () => {
    if (pdf.isPending) return
    toast(`Downloading ${fileName}`, {
      description: 'The PDF has the logo, the services, the total, the validity date and the terms.',
    })
    pdf.mutate(undefined, { onError: showPdfFailure })
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" className="active:scale-95">
            <Share2 aria-hidden="true" />
            Share
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72 rounded-xl p-1.5">
          {quotation.status === 'draft' && (
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              Still a draft: mark it as sent once the customer has it.
            </DropdownMenuLabel>
          )}
          <ShareItem
            icon={<Download aria-hidden="true" />}
            label="Download PDF"
            line={fileName}
            disabled={pdf.isPending}
            onSelect={download}
          />
          {canSee(role, 'quotation-sharing') && (
            <ShareItem
              icon={<Link2 aria-hidden="true" />}
              label="Share link"
              line="A page the customer opens, no sign-in"
              onSelect={() => setOpen('link')}
            />
          )}
          <ShareItem
            icon={<WhatsAppIcon aria-hidden="true" />}
            label="WhatsApp text"
            line="English or Urdu, to copy or send"
            onSelect={() => setOpen('whatsapp')}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      <ShareLinkDialog quotation={quotation} open={open === 'link'} onOpenChange={openChange('link')} />
      <WhatsappTextDialog quotation={quotation} open={open === 'whatsapp'} onOpenChange={openChange('whatsapp')} />
    </>
  )
}

export default ShareMenu
