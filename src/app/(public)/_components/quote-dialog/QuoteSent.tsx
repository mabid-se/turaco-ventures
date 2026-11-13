'use client'

import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { QuoteItem } from '@/hooks/use-quote-dialog'
import { WHATSAPP_LINK } from '@/lib/constants'
import { CircleCheck, Clock } from 'lucide-react'
import { useEffect, useRef } from 'react'

const STATES = {
  sent: {
    icon: <CircleCheck className="size-7" aria-hidden="true" />,
    title: 'Request sent',
    action: 'Chat with us now',
  },
  duplicate: {
    icon: <Clock className="size-7" aria-hidden="true" />,
    title: 'We already have this request',
    action: 'Message us on WhatsApp',
  },
}

/** The duplicate message names the item and its date (mockups m1-06, m1-07); it only repeats what the visitor typed. */
const duplicateText = (item: QuoteItem) => {
  const [what, date] = item.kind === 'hotel' ? ['hotel', 'check-in'] : ['vehicle', 'start']
  return `You have already asked about this ${what} for the same ${date} date from this phone number. We are working on it and will contact you, so there is no need to send it again.`
}

type QuoteSentProps = { state: keyof typeof STATES; item: QuoteItem }

/**
 * The dialog after the API answered (spec M1-05 AC-10): "Request sent" (201) or "We already have this request" (409,
 * nothing new saved), in place of the form, with focus on the heading.
 */
const QuoteSent = ({ state, item }: QuoteSentProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { icon, title, action } = STATES[state]

  useEffect(() => {
    headingRef.current?.focus()
  }, [state])

  return (
    <div
      role="status"
      data-state={state}
      className="group/sent grid min-h-0 flex-1 content-start justify-items-center gap-3 overflow-y-auto p-6 text-center sm:p-8"
    >
      <span className="grid size-14 place-items-center rounded-full bg-success text-success-foreground group-data-[state=duplicate]/sent:bg-secondary group-data-[state=duplicate]/sent:text-secondary-foreground">
        {icon}
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="text-h3 outline-none">
        {title}
      </h3>
      <p className="max-w-md text-muted-foreground">
        {state === 'sent'
          ? 'Thank you. We check availability and send your quote on WhatsApp or by phone.'
          : duplicateText(item)}
      </p>
      <Button asChild variant="whatsapp" className="mt-2">
        <a href={WHATSAPP_LINK}>
          <WhatsAppIcon />
          {action}
        </a>
      </Button>
    </div>
  )
}

export default QuoteSent
