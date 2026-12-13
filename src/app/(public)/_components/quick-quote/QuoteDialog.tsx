'use client'

import FormLoadStatus from '@/app/_components/shared/FormLoadStatus'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useLazyComponent } from '@/hooks/use-lazy-component'
import { QuoteOpenerContext } from '@/hooks/use-quote-opener'
import { openingTitle, type QuickQuoteOpening } from '@/lib/quick-quote-opening'
import type { QuoteOptions } from '@/lib/quote-page'
import { type ReactNode, useState } from 'react'

type QuoteDialogProps = {
  options: QuoteOptions
  siteKey?: string
  isProduction: boolean
  children: ReactNode
}

/** The form's code (date picker, form and validation libraries) loads when the dialog first opens (spec M7-02 AC-6). */
const loadQuickQuote = () => import('@/app/(public)/_components/quick-quote/QuickQuote')

/**
 * The site's one quote dialog (spec M4-07 AC-8, mockup m4-07): every QuoteLink inside opens it with its item. Each
 * opening is a new fill (closing clears the answers). Centred from sm, a bottom sheet with its own scroll on phones.
 */
const QuoteDialog = ({ options, siteKey, isProduction, children }: QuoteDialogProps) => {
  const [opening, setOpening] = useState<QuickQuoteOpening>({})
  const [fill, setFill] = useState(0)
  const [isOpen, setOpen] = useState(false)
  const title = openingTitle(opening, options)
  const { Component: QuickQuote, failed, retry } = useLazyComponent(loadQuickQuote, isOpen)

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
          {QuickQuote ? (
            <QuickQuote
              key={fill}
              options={options}
              opening={opening}
              siteKey={siteKey}
              isProduction={isProduction}
              onCancel={() => setOpen(false)}
            />
          ) : (
            <FormLoadStatus failed={failed} onRetry={retry} />
          )}
        </DialogContent>
      </Dialog>
    </QuoteOpenerContext>
  )
}

export default QuoteDialog
