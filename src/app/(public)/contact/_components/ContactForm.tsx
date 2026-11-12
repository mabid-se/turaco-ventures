'use client'

import TurnstileWidget from '@/app/(public)/_components/TurnstileWidget'
import ContactFields from '@/app/(public)/contact/_components/ContactFields'
import ContactSent from '@/app/(public)/contact/_components/ContactSent'
import { Button } from '@/app/_components/ui/button'
import { useContactForm } from '@/hooks/use-contact-form'
import { WHATSAPP_LINK } from '@/lib/constants'
import { ArrowRight, CircleAlert, LoaderCircle } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useWatch } from 'react-hook-form'

const FormAlert = ({ children, withWhatsApp = false }: { children: ReactNode; withWhatsApp?: boolean }) => (
  <div
    role="alert"
    className="mt-5 flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm text-destructive"
  >
    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <p>
      {children}
      {withWhatsApp && (
        <>
          {' '}
          <a href={WHATSAPP_LINK} className="font-semibold underline underline-offset-4">
            WhatsApp
          </a>
        </>
      )}
    </p>
  </div>
)

type SendButtonProps = { isSending: boolean; isUnavailable: boolean; hasToken: boolean }

/** "Send message", marked disabled until Turnstile gives a token (API guide 5.5); "Sending…" while it waits. */
const SendButton = ({ isSending, isUnavailable, hasToken }: SendButtonProps) => {
  if (isSending) {
    return (
      <Button type="button" size="lg" aria-disabled="true" className="aria-disabled:cursor-progress">
        <LoaderCircle className="animate-spin" aria-hidden="true" />
        Sending…
      </Button>
    )
  }
  return (
    <Button
      type="submit"
      size="lg"
      disabled={isUnavailable}
      aria-disabled={!hasToken || undefined}
      className="aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
    >
      Send message <ArrowRight aria-hidden="true" />
    </Button>
  )
}

type ContactFormProps = { siteKey?: string; isProduction: boolean }

/** The contact form card (spec M1-02 AC-4 to AC-9): the form, or the thank-you message in its place. */
const ContactForm = ({ siteKey, isProduction }: ContactFormProps) => {
  const contact = useContactForm({ siteKey, isProduction })
  const { errors } = contact.form.formState
  const token = useWatch({ control: contact.form.control, name: 'turnstileToken' })
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [isReturning, setReturning] = useState(false)
  const isUnavailable = contact.turnstile.mode === 'unavailable'

  useEffect(() => {
    if (isReturning && !contact.sentTo) headingRef.current?.focus()
  }, [isReturning, contact.sentTo])

  const sendAnother = () => {
    contact.sendAnother()
    setReturning(true)
  }

  return (
    <section
      aria-labelledby={contact.sentTo ? 'contact-sent-title' : 'form-title'}
      className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm lg:self-start"
    >
      {contact.sentTo && <ContactSent sentTo={contact.sentTo} onSendAnother={sendAnother} />}
      {!contact.sentTo && (
        <form noValidate aria-labelledby="form-title" onSubmit={contact.submit} className="p-4 sm:p-6">
          <h2 id="form-title" ref={headingRef} tabIndex={-1} className="text-h3 outline-none">
            Send us a message
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We reply on WhatsApp or by phone. We never share your number.
          </p>
          {isUnavailable && (
            <FormAlert withWhatsApp>The form is not available right now. Send us your message on WhatsApp.</FormAlert>
          )}
          {Object.keys(errors).length > 0 && <FormAlert>Please check the marked fields.</FormAlert>}
          {contact.notice === 'rate-limited' && (
            <FormAlert withWhatsApp>
              You have sent several messages in the last hour. Please try again later, or send your message on WhatsApp.
            </FormAlert>
          )}
          <ContactFields form={contact.form} />
          {/* Honeypot (spec M1-02 AC-9): hidden from people and screen readers, sent as it is. */}
          <div hidden aria-hidden="true">
            <label>
              Leave this empty
              <input type="text" tabIndex={-1} autoComplete="off" {...contact.form.register('website')} />
            </label>
          </div>
          <div className="mt-6">
            <TurnstileWidget turnstile={contact.turnstile} error={errors.turnstileToken?.message} />
          </div>
          <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">No account needed.</p>
            <SendButton isSending={contact.isSending} isUnavailable={isUnavailable} hasToken={Boolean(token)} />
          </div>
        </form>
      )}
    </section>
  )
}

export default ContactForm
