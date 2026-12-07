'use client'

import QuickQuote from '@/app/(public)/_components/quick-quote/QuickQuote'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { QuoteOpenerContext } from '@/hooks/use-quote-opener'
import { openingTitle, type QuickQuoteOpening } from '@/lib/quick-quote'
import type { QuoteOptions } from '@/lib/quote-page'
import { type ReactNode, useState } from 'react'

type QuoteDialogProps = {
  options: QuoteOptions
  siteKey?: string
  isProduction: boolean
  children: ReactNode
}

/**
 * The site's one quote dialog (spec M4-07 AC-8, mockup m4-07): every QuoteLink inside opens it with its item. Each
 * opening is a new fill (closing clears the answers). Centred from sm, a bottom sheet with its own scroll on phones.
 */
const QuoteDialog = ({ options, siteKey, isProduction, children }: QuoteDialogProps) => {
  const [opening, setOpening] = useState<QuickQuoteOpening>({})
  const [fill, setFill] = useState(0)
  const [isOpen, setOpen] = useState(false)
  const title = openingTitle(opening, options)

  const open = (next: QuickQuoteOpening) => {
    setOpening(next)
    setFill((count) => count + 1)
    setOpen(true)
  }

  return (
    <QuoteOpenerContext value={open}>
      {children}
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent className="inset-x-0 top-auto bottom-0 flex max-h-viewport-xl max-w-none translate-y-0 flex-col gap-0 overflow-y-auto rounded-t-2xl rounded-b-none border bg-card p-0 text-base text-card-foreground shadow-lg ring-0 sm:inset-x-4 sm:top-1/2 sm:bottom-auto sm:max-h-viewport-lg sm:max-w-lg sm:-translate-y-1/2 sm:rounded-2xl">
          <div className="border-b px-4 py-4 pr-12 sm:px-6">
            <DialogTitle className="font-sans text-lg font-semibold">Request a quote</DialogTitle>
            <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
              {[title, 'Four short steps, no account.'].filter(Boolean).join('. ')}
            </DialogDescription>
          </div>
          <QuickQuote
            key={fill}
            options={options}
            opening={opening}
            siteKey={siteKey}
            isProduction={isProduction}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </QuoteOpenerContext>
  )
}

export default QuoteDialog
