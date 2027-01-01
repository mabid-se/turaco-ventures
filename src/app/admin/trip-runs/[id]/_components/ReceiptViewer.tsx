'use client'

import { LoaderCircle, RotateCcw, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useReceiptLink } from '@/hooks/use-receipt-link'

/** A saved expense's receipt, opened through a fresh link, or the address of a photo still on this device. */
export type ReceiptSource = { expenseId: string } | { url: string }

const MIDDLE = 'absolute inset-0 grid place-content-center justify-items-center gap-4 text-center'

const Loading = () => (
  <div role="status" aria-label="Loading the receipt" className={MIDDLE}>
    <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
  </div>
)

const Problem = ({ text, onRetry }: { text: string; onRetry?: () => void }) => (
  <div className={MIDDLE}>
    <p role="alert">{text}</p>
    {onRetry && (
      <Button type="button" variant="outline-inverse" onClick={onRetry}>
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>
    )}
  </div>
)

const NOT_OPENED = 'We could not open this receipt.'

type PhotoProps = { url: string; alt: string; onRetry?: () => void }

/** The photo from its own address: the website's photo resizing would keep a copy for 31 days (spec M9-09 AC-7). */
const Photo = ({ url, alt, onRetry }: PhotoProps) => {
  const [state, setState] = useState<'loading' | 'shown' | 'failed'>('loading')
  if (state === 'failed') return <Problem text={NOT_OPENED} onRetry={onRetry} />
  return (
    <>
      {state === 'loading' && <Loading />}
      {/* eslint-disable-next-line @next/next/no-img-element -- a private photo must not go through next/image */}
      <img
        src={url}
        alt={alt}
        data-state={state}
        onLoad={() => setState('shown')}
        onError={() => setState('failed')}
        className="absolute inset-0 size-full object-contain opacity-0 transition-opacity duration-300 data-[state=shown]:opacity-100 motion-reduce:transition-none"
      />
    </>
  )
}

const SavedPhoto = ({ expenseId, alt }: { expenseId: string; alt: string }) => {
  const link = useReceiptLink(expenseId)
  if (link.isGone) return <Problem text="This receipt is no longer available." />
  if (link.isError) return <Problem text={NOT_OPENED} onRetry={link.retry} />
  if (!link.url) return <Loading />
  return <Photo key={link.askedAt} url={link.url} alt={alt} onRetry={link.retry} />
}

type ReceiptViewerProps = {
  /** "Receipt photo" on the add form; "Receipt: Fuel, PKR 5,400" for a saved expense (web M6-04). */
  title: string
  /** "December 10th, 2026, 7:50 AM · Cash · Usman Tariq" for a saved expense. */
  details?: string
  source: ReceiptSource
  open: boolean
  onClose: () => void
}

/**
 * The receipt viewer (spec M6-03 AC-9, Q4 A; DESIGN.md receipt viewer; mockups `m6-02`, `m6-03`): full screen on the
 * inverse colour, the title and details, the photo whole, and "Close the receipt" focused on open. Escape or close
 * gives focus back to what opened it. Web M6-04 opens it from the expense rows; spec M9-09 loads the photo only now.
 */
const ReceiptViewer = ({ title, details, source, open, onClose }: ReceiptViewerProps) => {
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
            {'url' in source && <Photo url={source.url} alt={title} />}
            {'expenseId' in source && <SavedPhoto expenseId={source.expenseId} alt={title} />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ReceiptViewer
