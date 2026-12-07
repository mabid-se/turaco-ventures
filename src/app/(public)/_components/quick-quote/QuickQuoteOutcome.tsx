'use client'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { QuickQuoteAnswer, QuickQuoteState } from '@/hooks/use-quick-quote'
import { WHATSAPP_LINK } from '@/lib/constants'
import { duplicateMessage, quickQuoteSummary, sentMessage } from '@/lib/quick-quote-request'
import { CircleCheck, Clock } from 'lucide-react'
import type { ReactNode, Ref } from 'react'

type OutcomeProps = { quote: QuickQuoteState; answer: QuickQuoteAnswer; headingRef: Ref<HTMLHeadingElement> }

type AnswerProps = {
  icon: ReactNode
  title: string
  line: string
  headingRef: Ref<HTMLHeadingElement>
  children: ReactNode
}

const ICON = 'grid size-12 shrink-0 place-items-center rounded-full p-3'

/** The answer's icon, heading (focused), line, anything under it and the two buttons. */
const Answer = ({ icon, title, line, headingRef, children }: AnswerProps) => (
  <div role="status" className="p-4 sm:p-6">
    {icon}
    <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-h3 outline-none">
      {title}
    </h3>
    <p className="mt-1 max-w-xl text-muted-foreground">{line}</p>
    {children}
  </div>
)

const Actions = ({ children }: { children: ReactNode }) => (
  <div className="mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:flex-wrap">
    <Button asChild variant="whatsapp" size="lg">
      <a href={WHATSAPP_LINK}>
        <WhatsAppIcon className="size-4" />
        Message us on WhatsApp
      </a>
    </Button>
    {children}
  </div>
)

/**
 * The API's answer in place of the steps (spec M4-07 AC-6, AC-7): "Thank you" with what the guest sent, or "We already
 * have this request" (409). Focus moves to the heading.
 */
const QuickQuoteOutcome = ({ quote, answer, headingRef }: OutcomeProps) => {
  const context = { options: quote.options, departures: quote.departures.departures }

  if (answer.kind === 'duplicate') {
    return (
      <Answer
        icon={<Clock className={`${ICON} bg-secondary text-secondary-foreground`} aria-hidden="true" />}
        title="We already have this request"
        line={duplicateMessage(answer.values, context)}
        headingRef={headingRef}
      >
        <Actions>
          <Button type="button" variant="outline" size="lg" onClick={quote.changeDetails}>
            Change details
          </Button>
        </Actions>
      </Answer>
    )
  }

  return (
    <Answer
      icon={<CircleCheck className={`${ICON} bg-success text-success-foreground`} aria-hidden="true" />}
      title="Thank you, we have your request"
      line={sentMessage(answer.values)}
      headingRef={headingRef}
    >
      <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-xl bg-muted p-4 text-sm sm:grid-cols-2 sm:p-5">
        {quickQuoteSummary(answer.values, context).map((row) => (
          <div key={row.term}>
            <dt className="text-muted-foreground">{row.term}</dt>
            <dd className="font-semibold">{row.detail}</dd>
          </div>
        ))}
      </dl>
      <Actions>
        <Button type="button" variant="outline" size="lg" onClick={quote.sendAnother}>
          Send another request
        </Button>
      </Actions>
    </Answer>
  )
}

export default QuickQuoteOutcome
