'use client'

import { X } from 'lucide-react'
import { useRef } from 'react'

import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'

type ReceiptViewerProps = {
  /** "Receipt photo" on the add form; "Receipt: Fuel, PKR 5,400" for a saved expense (web M6-04). */
  title: string
  /** "December 10th, 2026, 7:50 AM · Cash · Usman Tariq" for a saved expense. */
  details?: string
  url: string
  open: boolean
  onClose: () => void
}

/**
 * The receipt viewer (spec M6-03 AC-9, Q4 A; DESIGN.md receipt viewer; mockups `m6-02`, `m6-03`): full screen on the
 * inverse colour, the title and details, the photo whole, and "Close the receipt" focused on open. Escape or close
 * gives focus back to what opened it. Web M6-04 opens it from the expense rows.
 */
const ReceiptViewer = ({ title, details, url, open, onClose }: ReceiptViewerProps) => {
  const opener = useRef<HTMLElement | null>(null)
  const close = useRef<HTMLButtonElement>(null)

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        {...(!details && { 'aria-describedby': undefined })}
        onOpenAutoFocus={(event) => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          event.preventDefault()
          close.current?.focus()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          opener.current?.focus()
        }}
        className="inset-0 top-0 flex max-w-none translate-y-0 flex-col gap-0 rounded-none bg-inverse p-0 text-inverse-foreground ring-0 sm:inset-x-0"
      >
        <div className="mx-auto flex w-full max-w-page shrink-0 items-start justify-between gap-4 px-gutter py-4">
          <div className="min-w-0">
            <DialogTitle className="font-sans text-base font-semibold text-inverse-foreground">{title}</DialogTitle>
            {details && <DialogDescription className="text-sm text-inverse-foreground/85">{details}</DialogDescription>}
          </div>
          <DialogClose asChild>
            <Button ref={close} type="button" variant="outline-inverse" size="icon" aria-label="Close the receipt">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>
        <div className="relative min-h-0 flex-1 px-4 pb-6">
          <div className="relative size-full">
            <RemotePhoto src={url} alt={title} sizes="100vw" className="object-contain" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ReceiptViewer
