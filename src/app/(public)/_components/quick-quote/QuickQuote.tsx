'use client'

import QuickQuoteOutcome from '@/app/(public)/_components/quick-quote/QuickQuoteOutcome'
import { AboutStep, ReachStep } from '@/app/(public)/_components/quick-quote/QuickQuoteDetails'
import { NeedStep, WhenStep } from '@/app/(public)/_components/quick-quote/QuickQuoteSteps'
import { Button } from '@/app/_components/ui/button'
import { type QuickQuoteState, useQuickQuote } from '@/hooks/use-quick-quote'
import { HOME_PAGE_LINK } from '@/lib/constants'
import type { QuickQuoteOpening, QuickQuoteStep } from '@/lib/quick-quote'
import type { QuoteOptions } from '@/lib/quote-page'
import { ArrowRight, Check, ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

export type QuickQuoteProps = {
  options: QuoteOptions
  opening: QuickQuoteOpening
  siteKey?: string
  isProduction: boolean
  /** The dialog's Cancel; the page's Cancel goes home. */
  onCancel?: () => void
}

/** The four steps (AC-1, mockup m4-07): title and the line under it. */
const STEPS: { step: QuickQuoteStep; title: string; line: string }[] = [
  { step: 1, title: 'What you need', line: 'Tell us what the quote is for.' },
  { step: 2, title: 'When and who', line: 'Rough dates are fine; we confirm everything when we call.' },
  { step: 3, title: 'About you', line: 'So we can send your quote. We never share your number.' },
  { step: 4, title: 'How we reach you', line: 'Then send. No payment now.' },
]

const stateOf = (item: QuickQuoteStep, step: QuickQuoteStep) =>
  (item < step && 'done') || (item === step && 'current') || 'next'

/** Numbered circles joined by lines; a reached step can be reopened, a later one waits for "Next" (AC-1). */
const StepNav = ({ quote }: { quote: QuickQuoteState }) => (
  <nav aria-label="Quote request steps" className="mt-5">
    <ol className="flex items-center">
      {STEPS.map(({ step, title }) => (
        <li key={step} data-state={stateOf(step, quote.step)} className="group/step flex items-center not-last:flex-1">
          <button
            type="button"
            aria-label={`Step ${step}: ${title}`}
            aria-current={(step === quote.step && 'step') || undefined}
            data-state={stateOf(step, quote.step)}
            disabled={step > quote.furthest}
            onClick={() => quote.goTo(step)}
            className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card text-sm font-semibold text-muted-foreground tabular-nums transition-colors after:absolute after:-inset-2 disabled:cursor-not-allowed data-[state=current]:border-primary data-[state=current]:bg-primary data-[state=current]:text-primary-foreground data-[state=done]:border-primary data-[state=done]:text-primary"
          >
            <span className="group-data-[state=done]/step:hidden">{step}</span>
            <Check className="hidden size-4 group-data-[state=done]/step:block" aria-hidden="true" />
          </button>
          {step < 4 && (
            <span
              aria-hidden="true"
              className="mx-1 h-0.5 min-w-2 flex-1 rounded-full bg-muted group-data-[state=done]/step:bg-primary"
            />
          )}
        </li>
      ))}
    </ol>
  </nav>
)

const CancelButton = ({ onCancel }: { onCancel?: () => void }) => {
  if (onCancel) {
    return (
      <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
        Cancel
      </Button>
    )
  }
  return (
    <Button asChild variant="ghost" size="lg">
      <Link href={HOME_PAGE_LINK}>Cancel</Link>
    </Button>
  )
}

const SendButton = ({ quote }: { quote: QuickQuoteState }) => {
  if (quote.isSending) {
    return (
      <Button type="button" size="lg" aria-disabled="true" className="aria-disabled:cursor-progress">
        <LoaderCircle className="animate-spin" aria-hidden="true" />
        Sending…
      </Button>
    )
  }
  return (
    <Button type="submit" size="lg" disabled={quote.turnstile.mode === 'unavailable'}>
      Send request <ArrowRight aria-hidden="true" />
    </Button>
  )
}

/** Back or Cancel, then Next or Send; they end the step, so the WhatsApp button never covers Next (UI states). */
const StepFooter = ({ quote, onCancel }: { quote: QuickQuoteState; onCancel?: () => void }) => (
  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
    {quote.step === 1 && <CancelButton onCancel={onCancel} />}
    {quote.step > 1 && (
      <Button type="button" variant="outline" size="lg" onClick={quote.back}>
        <ChevronLeft aria-hidden="true" />
        Back
      </Button>
    )}
    {quote.step < 4 && (
      <Button type="submit" size="lg">
        Next <ChevronRight aria-hidden="true" />
      </Button>
    )}
    {quote.step === 4 && <SendButton quote={quote} />}
  </div>
)

const MOTION = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

/**
 * The website quick quote (spec M4-07, mockup m4-07-quick-quote.html), on /request-quote and in the quote dialog: the
 * open step with its title and the step circles, or the API's answer in their place. Focus follows the guest.
 */
const QuickQuote = ({ onCancel, ...props }: QuickQuoteProps) => {
  const quote = useQuickQuote(props)
  const heading = useRef<HTMLHeadingElement>(null)
  const { focus, clearFocus, form } = quote
  const current = STEPS[quote.step - 1]!

  useEffect(() => {
    if (!focus) return
    if (focus === 'heading') heading.current?.focus()
    else form.setFocus(focus)
    clearFocus()
  }, [focus, clearFocus, form])

  if (quote.answer) return <QuickQuoteOutcome quote={quote} answer={quote.answer} headingRef={heading} />

  return (
    <>
      <div key={quote.step} className={`border-b px-4 pt-5 pb-4 sm:px-6 sm:pt-6 ${MOTION}`}>
        <h3 ref={heading} tabIndex={-1} className="text-h3 outline-none">
          {current.title}
          <span className="sr-only">, step {quote.step} of 4</span>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{current.line}</p>
        <StepNav quote={quote} />
      </div>
      <form noValidate aria-label="Quote request" onSubmit={quote.submit} className="px-4 pt-5 pb-6 sm:px-6 sm:pt-6">
        <div key={quote.step} className={MOTION}>
          {quote.step === 1 && <NeedStep quote={quote} />}
          {quote.step === 2 && <WhenStep quote={quote} />}
          {quote.step === 3 && <AboutStep quote={quote} />}
          {quote.step === 4 && <ReachStep quote={quote} />}
        </div>
        <StepFooter quote={quote} onCancel={onCancel} />
      </form>
    </>
  )
}

export default QuickQuote
