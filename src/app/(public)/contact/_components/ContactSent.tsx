'use client'

import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import { Button } from '@/app/_components/ui/button'
import type { SentTo } from '@/hooks/use-contact-form'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, CircleCheck } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

const REPLY_LINES: Record<SentTo['preferredContact'], (phone: string) => string> = {
  whatsapp: (phone) => `We will reply on WhatsApp at ${phone}.`,
  call: (phone) => `We will call you at ${phone}.`,
}

type ContactSentProps = { sentTo: SentTo; onSendAnother: () => void }

/** The thank-you message that replaces the form (spec M1-02 AC-7); focus moves to its heading. */
const ContactSent = ({ sentTo, onSendAnother }: ContactSentProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div role="status" className="p-4 sm:p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 id="contact-sent-title" ref={headingRef} tabIndex={-1} className="text-h3 outline-none">
            Thank you, we have your message
          </h2>
          <p className="mt-1 text-muted-foreground">{REPLY_LINES[sentTo.preferredContact](sentTo.phone)}</p>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:flex-wrap">
        <Button asChild size="lg">
          <QuoteLink opening={{}}>
            Request a quote <ArrowRight aria-hidden="true" />
          </QuoteLink>
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onSendAnother}>
          Send another message
        </Button>
        <Button asChild variant="ghost" size="lg">
          <Link href={TRIPS_PAGE_LINK}>Browse trips</Link>
        </Button>
      </div>
    </div>
  )
}

export default ContactSent
