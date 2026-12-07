'use client'

import QuickQuote, { type QuickQuoteProps } from '@/app/(public)/_components/quick-quote/QuickQuote'
import { readOpening } from '@/lib/quick-quote'
import { useSearchParams } from 'next/navigation'

type QuoteFormCardProps = Omit<QuickQuoteProps, 'opening' | 'onCancel'> & {
  /** The link's query (AC-9); null while the page renders without the URL (the Suspense fallback). */
  params: URLSearchParams | null
}

/** The quick quote on /request-quote (spec M4-07 AC-9, mockup m4-07): the card, filled in from the link. */
const QuoteFormCard = ({ params, ...props }: QuoteFormCardProps) => (
  <section
    aria-labelledby="form-title"
    className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm lg:self-start"
  >
    <h2 id="form-title" className="sr-only">
      Quote request form
    </h2>
    <QuickQuote {...props} opening={(params && readOpening(params)) || {}} />
  </section>
)

/** The card with its opening read from the URL once; the page wraps it in Suspense (useSearchParams). */
export const QuoteFormFromUrl = (props: Omit<QuoteFormCardProps, 'params'>) => {
  const params = useSearchParams()
  return <QuoteFormCard {...props} params={params} />
}

export default QuoteFormCard
