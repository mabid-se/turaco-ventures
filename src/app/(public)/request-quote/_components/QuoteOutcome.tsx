'use client'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { QuoteAnswer, QuoteFormState } from '@/hooks/use-quote-form'
import { TRIPS_PAGE_LINK, WHATSAPP_LINK } from '@/lib/constants'
import { duplicateMessage, quoteSummary, sentMessage } from '@/lib/quote-page-request'
import { CircleCheck, Clock, Info } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode, Ref } from 'react'

type OutcomeProps = { quote: QuoteFormState; answer: QuoteAnswer; headingRef: Ref<HTMLHeadingElement> }

type AnswerProps = { icon: ReactNode; title: string; line: string; ref: Ref<HTMLHeadingElement> }

const Answer = ({ icon, title, line, ref }: AnswerProps) => (
  <div className="flex flex-col items-start gap-4 sm:flex-row">
    {icon}
    <div>
      <h3 ref={ref} tabIndex={-1} className="text-h3 outline-none">
        {title}
      </h3>
      <p className="mt-1 max-w-xl text-muted-foreground">{line}</p>
    </div>
  </div>
)

const Actions = ({ whatsApp, children }: { whatsApp: string; children: ReactNode }) => (
  <div className="mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:flex-wrap">
    <Button asChild variant="whatsapp" size="lg">
      <a href={WHATSAPP_LINK}>
        <WhatsAppIcon className="size-4" />
        {whatsApp}
      </a>
    </Button>
    {children}
    <Button asChild variant="ghost" size="lg">
      <Link href={TRIPS_PAGE_LINK}>Browse trips</Link>
    </Button>
  </div>
)

const ICON = 'grid size-12 shrink-0 place-items-center rounded-full'

/**
 * The API's answer in place of the form (spec M1-06 AC-9, AC-10): the thank-you message with what the visitor sent,
 * or "We already have this request" (409). Focus moves to the heading.
 */
const QuoteOutcome = ({ quote, answer, headingRef }: OutcomeProps) => {
  const context = { options: quote.options, departures: quote.departures.departures }

  if (answer.kind === 'duplicate') {
    return (
      <div role="status" className="p-4 sm:p-6">
        <Answer
          icon={<Clock className={`${ICON} bg-secondary p-3 text-secondary-foreground`} aria-hidden="true" />}
          title="We already have this request"
          line={duplicateMessage(answer.values, context)}
          ref={headingRef}
        />
        <Actions whatsApp="Message us on WhatsApp">
          <Button type="button" variant="outline" size="lg" onClick={quote.changeDetails}>
            Change details
          </Button>
        </Actions>
      </div>
    )
  }

  return (
    <div role="status" className="p-4 sm:p-6">
      <Answer
        icon={<CircleCheck className={`${ICON} bg-success p-3 text-success-foreground`} aria-hidden="true" />}
        title="Thank you, we have your request"
        line={sentMessage(answer.values)}
        ref={headingRef}
      />
      <div className="mt-6 rounded-xl bg-muted p-4 sm:p-5">
        <h4 className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Your request</h4>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {quoteSummary(answer.values, context).map((row, index) => (
            <div key={row.term}>
              <dt id={`quote-summary-${index}`} className="text-muted-foreground">
                {row.term}
              </dt>
              <dd aria-labelledby={`quote-summary-${index}`} className="font-semibold">
                {row.detail}
              </dd>
            </div>
          ))}
        </dl>
        {answer.addOnNote && (
          <p className="mt-4 flex items-start gap-2 rounded-md border bg-card p-3 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {answer.addOnNote}
          </p>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Spotted a mistake? Tell us on WhatsApp and we will correct it.
        </p>
      </div>
      <Actions whatsApp="Chat on WhatsApp">
        <Button type="button" variant="outline" size="lg" onClick={quote.sendAnother}>
          Send another request
        </Button>
      </Actions>
    </div>
  )
}

export default QuoteOutcome
