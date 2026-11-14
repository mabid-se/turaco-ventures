'use client'

import QuoteOutcome from '@/app/(public)/request-quote/_components/QuoteOutcome'
import { StepOne, StepTwo } from '@/app/(public)/request-quote/_components/QuoteSteps'
import { useQuoteForm } from '@/hooks/use-quote-form'
import type { QuoteOptions } from '@/lib/quote-page'
import { Check } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

type QuoteFormProps = {
  options: QuoteOptions
  /** The link's prefill (AC-2); null while the page renders without the URL (the Suspense fallback). */
  params: URLSearchParams | null
  siteKey?: string
  isProduction: boolean
}

const STEPS = [
  { number: 1, name: 'What you need' },
  { number: 2, name: 'Your details' },
]

const stateOf = (number: number, step: number) => (number < step && 'done') || (number === step && 'current') || 'next'

/** "1 What you need", "2 Your details" (AC-6): the current step is marked, a done step shows a check. */
const StepIndicator = ({ step }: { step: 1 | 2 }) => (
  <>
    <ol aria-label="Steps" className="grid grid-cols-2 gap-3 border-b px-4 py-4 sm:px-6">
      {STEPS.map((item) => (
        <li
          key={item.number}
          data-state={stateOf(item.number, step)}
          aria-current={(item.number === step && 'step') || undefined}
          className="group/step flex items-center gap-3"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-input font-semibold text-muted-foreground group-data-[state=current]/step:border-primary group-data-[state=current]/step:bg-primary group-data-[state=current]/step:text-primary-foreground group-data-[state=done]/step:border-success group-data-[state=done]/step:bg-success group-data-[state=done]/step:text-success-foreground">
            <span className="group-data-[state=done]/step:hidden">{item.number}</span>
            <Check className="hidden size-5 group-data-[state=done]/step:block" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-muted-foreground group-data-[state=current]/step:text-foreground group-data-[state=done]/step:text-foreground">
            {item.name}
          </span>
        </li>
      ))}
    </ol>
    <p className="sr-only" aria-live="polite">
      {step === 1 ? 'Step 1 of 2: what you need.' : 'Step 2 of 2: your details.'}
    </p>
  </>
)

/**
 * The request-a-quote form card (spec M1-06 AC-2 to AC-10, mockup m1-08): the step indicator and the two steps, or the
 * API's answer in their place. Focus follows the visitor: a step heading, the first invalid field or the answer.
 */
const QuoteForm = (props: QuoteFormProps) => {
  const quote = useQuoteForm(props)
  const heading = useRef<HTMLHeadingElement>(null)
  const { focus, clearFocus, form } = quote

  useEffect(() => {
    if (!focus) return
    if (focus === 'step-1' || focus === 'step-2' || focus === 'outcome') heading.current?.focus()
    else form.setFocus(focus)
    if (focus === 'outcome') heading.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    clearFocus()
  }, [focus, clearFocus, form])

  return (
    <section
      aria-labelledby="form-title"
      className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm lg:self-start"
    >
      <h2 id="form-title" className="sr-only">
        Quote request form
      </h2>
      {quote.answer && <QuoteOutcome quote={quote} answer={quote.answer} headingRef={heading} />}
      {!quote.answer && (
        <>
          <StepIndicator step={quote.step} />
          <form noValidate aria-labelledby="form-title" onSubmit={quote.submit}>
            {quote.step === 1 && <StepOne quote={quote} headingRef={heading} />}
            {quote.step === 2 && <StepTwo quote={quote} headingRef={heading} />}
          </form>
        </>
      )}
    </section>
  )
}

/** The form with its prefill read from the URL once; the page wraps it in Suspense (useSearchParams). */
export const QuoteFormFromUrl = (props: Omit<QuoteFormProps, 'params'>) => {
  const params = useSearchParams()
  return <QuoteForm {...props} params={params} />
}

export default QuoteForm
